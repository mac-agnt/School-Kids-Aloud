/* Attendance: today's register at 14:25. Staff check every child in and out.
   Agents may suggest; only a staff tap changes the register. */
import { useMemo, useState } from "react";
import { Btn, Card, Chip, Drawer, SearchField, Stat } from "../../components/ui";
import { YESTERDAY_GAP, centreById, fmtDate } from "../seed";
import { nowTime, useSka } from "../store";
import { FilterBar, Field, Pills, RecordLink, Table, cls } from "../ui";
import type { Attendance as Att, Child } from "../types";
import { GAP_TASK, doCheckIn, resolveGap } from "./actions";
import { AbsentSheet, AttChip, CentreDot, CheckoutSheet, isPreschool, todayRows, type TodayRow } from "./shared";

type F = "all" | Att["state"];

export default function Attendance() {
  const s = useSka();
  const [f, setF] = useState<F>("all");
  const [q, setQ] = useState("");
  const [out, setOut] = useState<Child | null>(null);
  const [abs, setAbs] = useState<Child | null>(null);
  const [dismissed, setDismissed] = useState<string[]>([]);
  const rows = todayRows(s, s.centre);
  const count = (st: Att["state"]) => rows.filter((r) => r.att.state === st).length;
  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    return rows.filter((r) => (f === "all" || r.att.state === f) && (!t || (r.child.first + " " + r.child.last + " " + r.child.school).toLowerCase().includes(t)));
  }, [rows, f, q]);

  // A suggestion an agent may raise from a parent message. It changes nothing until a member of staff taps it.
  const suggest = rows.find((r) => r.att.state === "expected" && r.centreId === "castleknock" && r.child.id !== YESTERDAY_GAP.childId);
  const gapOpen = !!s.tasks.find((t) => t.id === GAP_TASK && !t.done) && (s.centre === "all" || s.centre === "pelletstown");

  return (
    <>
      <div className="cc-strip">
        <Stat label={"On the register at " + nowTime(s)} value={rows.length} />
        <Stat label="In" value={count("in")} tone="ok" />
        <Stat label="Expected" value={count("expected")} note="Senior collections from 14:20" />
        <Stat label="Absent" value={count("absent")} />
        <Stat label="Collected" value={count("out")} />
      </div>

      {gapOpen && <GapCard />}

      {suggest && !dismissed.includes(suggest.child.id) && (
        <div className="cc-suggest">
          <div className="cc-suggest-tag">Suggestion · needs a staff tap</div>
          <p>
            Parent Communications read a message in the parent inbox at 12:52: <RecordLink id={suggest.child.id} /> has a dental appointment and will not come to afterschool today. Nothing has changed on the register.
          </p>
          <div className="sk-row">
            <Btn size="sm" variant="primary" onClick={() => setAbs(suggest.child)}>Review and mark absent</Btn>
            <Btn size="sm" variant="ghost" onClick={() => setDismissed((d) => [...d, suggest.child.id])}>Not now</Btn>
          </div>
        </div>
      )}

      <FilterBar>
        <SearchField value={q} onChange={setQ} placeholder="Search children or schools" />
        <Pills<F> value={f} onPick={setF} items={[["all", "Everyone"], ["expected", "Expected " + count("expected")], ["in", "In " + count("in")], ["absent", "Absent " + count("absent")], ["out", "Collected " + count("out")]]} />
      </FilterBar>

      <Card pad={false}>
        <Table<TodayRow>
          rows={shown}
          rowKey={(r) => r.child.id}
          max={40}
          initialSort={{ key: "st", dir: 1 }}
          empty="No children match. Try another filter."
          cols={[
            { key: "n", label: "Child", width: "1.5fr", sort: (r) => r.child.last + r.child.first, render: (r) => <RecordLink id={r.child.id} /> },
            { key: "c", label: "Class and school", width: "1.7fr", sort: (r) => r.child.school, render: (r) => <span className="sk-muted">{r.child.cls}, {r.child.school}</span> },
            { key: "ce", label: "Centre", width: "1fr", sort: (r) => r.centreId, render: (r) => <span className="sk-row"><CentreDot id={r.centreId} />{centreById(r.centreId)?.name}{isPreschool(s, r.child.id) ? " (pre)" : ""}</span> },
            { key: "st", label: "Status", width: ".8fr", sort: (r) => ["expected", "in", "absent", "out"].indexOf(r.att.state), render: (r) => <AttChip state={r.att.state} /> },
            { key: "t", label: "Times", width: "1fr", render: (r) => <span className="sk-num sk-muted">{r.att.inAt ? "In " + r.att.inAt : ""}{r.att.outAt ? " · Out " + r.att.outAt : ""}</span> },
            { key: "w", label: "Collector or reason", width: "1.4fr", render: (r) => <span className="sk-muted">{r.att.collector || r.att.reason || ""}</span> },
            {
              key: "a", label: "", width: "1.3fr", end: true, render: (r) => (
                <span className="sk-row cc-row-actions">
                  {r.att.state === "expected" && <Btn size="sm" variant="primary" onClick={(e) => { e.stopPropagation(); doCheckIn(r.child.id); }}>Check in</Btn>}
                  {r.att.state === "expected" && <Btn size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); setAbs(r.child); }}>Absent</Btn>}
                  {r.att.state === "in" && <Btn size="sm" onClick={(e) => { e.stopPropagation(); setOut(r.child); }}>Check out</Btn>}
                </span>
              ),
            },
          ]}
        />
      </Card>
      <p className="sk-muted cc-foot">Every entry records who made it and when. Agents never mark a child present, absent or collected.</p>
      <CheckoutSheet child={out} onClose={() => setOut(null)} />
      <AbsentSheet child={abs} onClose={() => setAbs(null)} />
    </>
  );
}

/* Yesterday's missing check-out. A gap in the record, closed only by a manager's own entry. */
function GapCard() {
  const s = useSka();
  const [open, setOpen] = useState(false);
  const c = s.children.find((x) => x.id === YESTERDAY_GAP.childId);
  const [time, setTime] = useState("17:45");
  const [who, setWho] = useState(c?.collectors[0]?.name || "");
  const [note, setNote] = useState("");
  const canResolve = s.role === "manager" || s.role === "executive";
  if (!c) return null;
  return (
    <>
      <div className={cls("cc-exception")}>
        <div className="cc-exception-main">
          <Chip tone="warn">Record gap</Chip>
          <p>
            <b>Pelletstown, {fmtDate(YESTERDAY_GAP.date, true)}:</b> <RecordLink id={c.id} /> was checked in but no check-out was recorded. The centre manager confirms the time and collector from the sign-out sheet.
          </p>
        </div>
        <Btn size="sm" variant="primary" disabled={!canResolve} title={canResolve ? undefined : "Switch to a centre manager or the director to confirm"} onClick={() => setOpen(true)}>Confirm manually</Btn>
      </div>
      <Drawer open={open} onClose={() => setOpen(false)} title="Complete Monday's record" sub={"For " + c.first + " " + c.last + ". This is saved as a manual entry with your name, not as a system record."}>
        <div className="sk-form">
          <Field label="Check-out time" hint="From the paper sign-out sheet">
            <input value={time} onChange={(e) => setTime(e.target.value)} />
          </Field>
          <Field label="Collected by">
            <select value={who} onChange={(e) => setWho(e.target.value)}>
              {c.collectors.filter((x) => x.verified).map((x) => <option key={x.name}>{x.name}</option>)}
            </select>
          </Field>
          <div className="is-wide">
            <Field label="How you confirmed it">
              <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="For example: signed sheet, and Orlaith remembers handing over" />
            </Field>
          </div>
        </div>
        <div className="cc-sheet-actions">
          <Btn variant="ghost" onClick={() => setOpen(false)}>Cancel</Btn>
          <Btn variant="primary" disabled={!/^\d\d:\d\d$/.test(time) || !who} onClick={() => { resolveGap(time, who, note); setOpen(false); }}>Save manual entry</Btn>
        </div>
      </Drawer>
    </>
  );
}

