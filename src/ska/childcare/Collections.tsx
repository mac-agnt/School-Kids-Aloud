/* School collections: every walk and classroom handover today, in time order.
   A child missing at the door is escalated to the manager and stays open
   until a person closes it. */
import { useState } from "react";
import { Btn, Chip, Stat } from "../../components/ui";
import { COLLECTION_GROUPS, DEMO_DATE, centreById } from "../seed";
import { nowTime, useSka } from "../store";
import { Pills, RecordLink, cls } from "../ui";
import type { CollectionEvent, CollectionGroup } from "../types";
import { confirmHandover, escalateCollection, notifiedAbsent } from "./actions";
import { CentreDot } from "./shared";

const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
const EV: Record<CollectionEvent["state"], [string, "ok" | "neutral" | "warn" | "info" | "bad"]> = {
  expected: ["Expected", "info"], handed_over: ["Handed over", "ok"], collected: ["Collected", "ok"], absent_notified: ["Absent, parent told us", "neutral"], exception: ["Escalated", "bad"],
};

type F = "all" | "open" | "done";

export default function Collections() {
  const s = useSka();
  const [f, setF] = useState<F>("all");
  const now = toMin(nowTime(s));
  const groups = COLLECTION_GROUPS.filter((g) => s.centre === "all" || g.centreId === s.centre).slice().sort((a, b) => a.time.localeCompare(b.time) || a.centreId.localeCompare(b.centreId));
  const evOf = (g: CollectionGroup) => g.childIds.map((id) => s.collections.find((c) => c.groupId === g.id && c.childId === id && c.date === DEMO_DATE) || { groupId: g.id, childId: id, date: DEMO_DATE, state: "expected" as const });
  const pending = (g: CollectionGroup) => evOf(g).filter((e) => e.state === "expected").length;
  const all = groups.flatMap(evOf);
  const shown = groups.filter((g) => f === "all" || (f === "open" ? pending(g) > 0 : pending(g) === 0));
  const times = Array.from(new Set(shown.map((g) => g.time)));
  return (
    <>
      <div className="cc-strip">
        <Stat label="Collection groups today" value={groups.length} />
        <Stat label="Handed over" value={all.filter((e) => e.state === "handed_over" || e.state === "collected").length} tone="ok" />
        <Stat label="Still to collect" value={all.filter((e) => e.state === "expected").length} note={"As of " + nowTime(s)} />
        <Stat label="Escalated" value={all.filter((e) => e.state === "exception").length} tone={all.some((e) => e.state === "exception") ? "bad" : undefined} />
      </div>
      <div className="sk-row is-between" style={{ marginBottom: 14 }}>
        <Pills<F> value={f} onPick={setF} items={[["all", "All groups"], ["open", "Still to collect"], ["done", "Complete"]]} />
        <span className="sk-muted">Infants handed over from 13:20. Seniors from 14:20.</span>
      </div>
      <div className="cc-timeline">
        {times.map((t) => {
          const at = toMin(t);
          const label = at <= now ? "Due " + t : "In " + (at - now) + " min, " + t;
          return (
            <section key={t} className="cc-slot">
              <div className={cls("cc-slot-time", at <= now && "is-past")}>
                <b>{t}</b>
                <span>{label}</span>
              </div>
              <div className="cc-slot-groups">
                {shown.filter((g) => g.time === t).map((g) => <Group key={g.id} g={g} evs={evOf(g)} due={at <= now} />)}
              </div>
            </section>
          );
        })}
        {!times.length && <p className="sk-muted">No groups match this filter.</p>}
      </div>
    </>
  );
}

function Group({ g, evs, due }: { g: CollectionGroup; evs: CollectionEvent[]; due: boolean }) {
  const s = useSka();
  const [open, setOpen] = useState(due && evs.some((e) => e.state === "expected"));
  const done = evs.filter((e) => e.state === "handed_over" || e.state === "collected").length;
  const absent = evs.filter((e) => e.state === "absent_notified").length;
  const waiting = evs.filter((e) => e.state === "expected");
  const lead = g.staffIds[0];
  return (
    <article className={cls("cc-group", waiting.length === 0 && "is-done", evs.some((e) => e.state === "exception") && "is-alert")}>
      <header className="cc-group-head">
        <button type="button" className="cc-group-toggle" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          <CentreDot id={g.centreId} />
          <span className="cc-group-title">
            <b>{g.school}</b>
            <span>{centreById(g.centreId)?.name} · {g.walk}</span>
          </span>
        </button>
        <div className="cc-group-count">
          <span className="sk-num"><b>{done}</b> of {evs.length - absent}</span>
          <small>handed over{absent ? ", " + absent + " absent" : ""}</small>
        </div>
        {waiting.length > 0 ? (
          <Btn size="sm" variant="primary" onClick={() => confirmHandover(g.id, waiting.map((e) => e.childId), lead)}>
            Confirm handover ({waiting.length})
          </Btn>
        ) : (
          <Chip tone="ok">Complete</Chip>
        )}
      </header>
      <div className="cc-group-staff">
        Walking: {g.staffIds.map((id, i) => <span key={id}>{i ? " and " : ""}<RecordLink id={id} muted /></span>)}
      </div>
      {open && (
        <ul className="cc-kids">
          {evs.map((e) => {
            const c = s.children.find((x) => x.id === e.childId);
            const [l, tone] = EV[e.state];
            return (
              <li key={e.childId}>
                <RecordLink id={e.childId} />
                <span className="sk-muted">{c?.cls}</span>
                <Chip tone={tone}>{l}{e.at ? " " + e.at : ""}</Chip>
                {e.state === "expected" && (
                  <span className="sk-row cc-row-actions">
                    <Btn size="sm" variant="ghost" onClick={() => confirmHandover(g.id, [e.childId], lead)}>Here</Btn>
                    <Btn size="sm" variant="ghost" onClick={() => notifiedAbsent(g.id, e.childId, "Parent told us before collection")}>Parent told us</Btn>
                    <Btn size="sm" variant="danger" onClick={() => escalateCollection(g.id, e.childId, g.centreId)}>Not at the door</Btn>
                  </span>
                )}
                {e.state === "exception" && <span className="cc-flag">Open with the manager</span>}
              </li>
            );
          })}
        </ul>
      )}
      {!open && (
        <button type="button" className="cc-more" onClick={() => setOpen(true)}>Show {evs.length} children</button>
      )}
    </article>
  );
}
