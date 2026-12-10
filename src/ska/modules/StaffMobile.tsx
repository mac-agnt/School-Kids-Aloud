/* Staff mobile workspace: what a practitioner at Castleknock uses on the
   centre phone. Large targets, one job per screen, the same shared records. */
import { useState, type ReactNode } from "react";
import { COLLECTION_GROUPS, DEMO_DATE, WEEK, dayOf, fmtDate } from "../seed";
import { can, nowTime, useSka } from "../store";
import { ackGaps } from "../derive";
import { Restricted, cls } from "../ui";
import type { CentreId, Child } from "../types";
import { ackStaffPolicy, blockCollector, confirmHandover, doAbsent, doCheckIn, doCheckOut, escalateCollection, quickNote, recordIncident } from "../childcare/actions";
import { todayRows } from "../childcare/shared";
import "../childcare/childcare.css";

const ME = "e-18";
const CENTRE: CentreId = "castleknock";
type Tab = "today" | "collect" | "shifts" | "note";

export default function StaffMobile() {
  const s = useSka();
  const [tab, setTab] = useState<Tab>("today");
  const [sheet, setSheet] = useState<{ kind: "out" | "absent"; child: Child } | null>(null);
  const me = s.employees.find((e) => e.id === ME)!;
  const medicalOk = can("medical", s.role);
  return (
    <div className="sm-root">
      <header className="sm-head">
        <div>
          <span className="sm-eyebrowless">Castleknock · {dayOf(DEMO_DATE)} {fmtDate(DEMO_DATE)} · {nowTime(s)}</span>
          <b>{me.first} {me.last}</b>
        </div>
        <span className="sm-avatar" aria-hidden="true">{me.first[0]}{me.last[0]}</span>
      </header>
      {!medicalOk && (
        <div className="sm-banner">Viewing as {s.role === "executive" ? "the director" : "your current role"}: allergy and medical details are hidden. Switch the role to Childcare staff to see them.</div>
      )}
      <main className="sm-body">
        {tab === "today" && <Today onSheet={setSheet} />}
        {tab === "collect" && <Collect />}
        {tab === "shifts" && <Shifts />}
        {tab === "note" && <Note onDone={() => setTab("today")} />}
      </main>
      <nav className="sm-tabs" aria-label="Staff workspace">
        {([["today", "Register"], ["collect", "Collections"], ["note", "Note"], ["shifts", "My week"]] as [Tab, string][]).map(([id, l]) => (
          <button key={id} type="button" className={cls(tab === id && "is-on")} aria-current={tab === id ? "page" : undefined} onClick={() => setTab(id)}>{l}</button>
        ))}
      </nav>
      {sheet && <Sheet sheet={sheet} onClose={() => setSheet(null)} />}
    </div>
  );
}

function Today({ onSheet }: { onSheet: (x: { kind: "out" | "absent"; child: Child }) => void }) {
  const s = useSka();
  const rows = todayRows(s, CENTRE).slice().sort((a, b) => ["in", "expected", "out", "absent"].indexOf(a.att.state) - ["in", "expected", "out", "absent"].indexOf(b.att.state) || a.child.first.localeCompare(b.child.first));
  const n = (st: string) => rows.filter((r) => r.att.state === st).length;
  const flagged = rows.filter((r) => r.att.state !== "absent" && (r.child.medical || r.child.dietary));
  return (
    <>
      <div className="sm-counts">
        <div><b>{n("in")}</b><span>In</span></div>
        <div><b>{n("expected")}</b><span>Expected</span></div>
        <div><b>{n("out")}</b><span>Gone home</span></div>
        <div><b>{n("absent")}</b><span>Absent</span></div>
      </div>
      <Section title="Allergy and diet flags" meta={flagged.length + " in today"}>
        <Restricted what="medical" refId="staff-mobile:castleknock">
          <div className="sm-flags">
            {flagged.slice(0, 8).map((r) => (
              <div key={r.child.id} className="sm-flag">
                <b>{r.child.first} {r.child.last[0]}.</b>
                <span>{[r.child.dietary, r.child.medical].filter(Boolean).join(" · ")}</span>
              </div>
            ))}
          </div>
        </Restricted>
      </Section>
      <Section title="Register" meta={"Tap to check in or out"}>
        <ul className="sm-list">
          {rows.map((r) => (
            <li key={r.child.id} className={cls("sm-kid", "is-" + r.att.state)}>
              <div className="sm-kid-main">
                <b>{r.child.first} {r.child.last}</b>
                <span>
                  {r.att.state === "in" ? "In since " + r.att.inAt : r.att.state === "out" ? "Home with " + r.att.collector?.split(" ")[0] + " at " + r.att.outAt : r.att.state === "absent" ? "Absent" : r.child.cls + ", " + r.child.school.replace(" National School", " NS")}
                </span>
              </div>
              {r.att.state === "expected" && (
                <div className="sm-kid-acts">
                  <button type="button" className="sm-btn is-ghost" onClick={() => onSheet({ kind: "absent", child: r.child })}>Absent</button>
                  <button type="button" className="sm-btn is-primary" onClick={() => doCheckIn(r.child.id)}>In</button>
                </div>
              )}
              {r.att.state === "in" && <button type="button" className="sm-btn" onClick={() => onSheet({ kind: "out", child: r.child })}>Check out</button>}
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}

function Collect() {
  const s = useSka();
  const groups = COLLECTION_GROUPS.filter((g) => g.centreId === CENTRE).slice().sort((a, b) => a.time.localeCompare(b.time));
  return (
    <>
      {groups.map((g) => {
        const evs = g.childIds.map((id) => s.collections.find((c) => c.groupId === g.id && c.childId === id && c.date === DEMO_DATE));
        const waiting = g.childIds.filter((_, i) => !evs[i] || evs[i]!.state === "expected");
        const done = evs.filter((e) => e && (e.state === "handed_over" || e.state === "collected")).length;
        const mine = g.staffIds.includes(ME);
        return (
          <Section key={g.id} title={g.time + " · " + g.school.replace(" National School", " NS")} meta={done + " of " + g.childIds.length + (mine ? " · you are walking" : "")}>
            {waiting.length ? (
              <>
                <ul className="sm-list">
                  {waiting.map((id) => {
                    const c = s.children.find((x) => x.id === id)!;
                    return (
                      <li key={id} className="sm-kid">
                        <div className="sm-kid-main"><b>{c.first} {c.last}</b><span>{c.cls}</span></div>
                        <div className="sm-kid-acts">
                          <button type="button" className="sm-btn is-ghost" onClick={() => escalateCollection(g.id, id, CENTRE)}>Not here</button>
                          <button type="button" className="sm-btn is-primary" onClick={() => confirmHandover(g.id, [id], ME)}>Got them</button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
                <button type="button" className="sm-btn is-primary is-wide" onClick={() => confirmHandover(g.id, waiting, ME)}>Confirm all {waiting.length} handed over</button>
              </>
            ) : (
              <p className="sm-done">All handed over.</p>
            )}
          </Section>
        );
      })}
      <p className="sm-small">If a child is not at the door, tap Not here. Gráinne is told straight away and the school office is called. Nothing closes until a person closes it.</p>
    </>
  );
}

function Shifts() {
  const s = useSka();
  const shifts = s.shifts.filter((x) => x.empId === ME && WEEK.includes(x.date) && x.start >= "12:00");
  const staffMissing = s.policies.filter((p) => p.audience !== "families" && ackGaps(s, p.id).missing.includes(ME));
  const readCollection = s.acks.some((a) => a.policyId === "POL-02" && a.who === ME && a.version >= 4);
  return (
    <>
      <Section title="This week" meta={shifts.length + " shifts"}>
        <ul className="sm-list">
          {WEEK.map((d) => {
            const sh = shifts.find((x) => x.date === d);
            return (
              <li key={d} className={cls("sm-shift", d === DEMO_DATE && "is-today")}>
                <b>{dayOf(d)} {fmtDate(d)}</b>
                <span>{sh ? (sh.status === "absent" ? "Absent" : sh.start + " to " + sh.end + (sh.status === "cover" ? " (cover)" : "")) : "Off"}</span>
              </li>
            );
          })}
        </ul>
      </Section>
      <Section title="To read" meta="Policies">
        {!readCollection ? (
          <div className="sm-policy">
            <b>Collection and Late Collection Policy v4</b>
            <p>Changed 1 December. Parents now name any new collector in the portal before the day, and late fees start at 18:00 sharp. You may be asked about it at the door.</p>
            <button type="button" className="sm-btn is-primary is-wide" onClick={() => ackStaffPolicy(ME, "POL-02")}>I have read the change</button>
          </div>
        ) : (
          <p className="sm-done">Collection Policy v4 read.</p>
        )}
        {staffMissing.map((p) => (
          <div key={p.id} className="sm-policy">
            <b>{p.title} v{p.version}</b>
            <button type="button" className="sm-btn is-primary is-wide" onClick={() => ackStaffPolicy(ME, p.id)}>Read and acknowledge</button>
          </div>
        ))}
      </Section>
    </>
  );
}

function Note({ onDone }: { onDone: () => void }) {
  const s = useSka();
  const kids = todayRows(s, CENTRE).filter((r) => r.att.state === "in");
  const [kid, setKid] = useState("");
  const [kind, setKind] = useState<"Note" | "Accident" | "Incident" | "Safeguarding concern">("Note");
  const [text, setText] = useState("");
  const save = () => {
    if (kind === "Note") quickNote(kid, text.trim());
    else recordIncident({ childId: kid, centreId: CENTRE, kind, summary: text.trim(), parentInformed: false });
    setText("");
    onDone();
  };
  return (
    <Section title="Quick note" meta="Saved to the child's record with your name">
      <label className="sm-field">
        <span>Child</span>
        <select value={kid} onChange={(e) => setKid(e.target.value)}>
          <option value="">Choose a child in the room</option>
          {kids.map((r) => <option key={r.child.id} value={r.child.id}>{r.child.first} {r.child.last}</option>)}
        </select>
      </label>
      <div className="sm-kinds">
        {(["Note", "Accident", "Incident", "Safeguarding concern"] as const).map((k) => (
          <button key={k} type="button" className={cls("sm-chip", kind === k && "is-on")} onClick={() => setKind(k)}>{k === "Safeguarding concern" ? "Safeguarding" : k}</button>
        ))}
      </div>
      <label className="sm-field">
        <span>{kind === "Safeguarding concern" ? "What you saw or were told" : "What happened"}</span>
        <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder={kind === "Note" ? "For example: ate all his dinner, tired after football" : "Time, where, what you did"} />
      </label>
      {kind === "Safeguarding concern" && <p className="sm-small is-warn">This goes to Gráinne only. It is not shown to agents or other staff.</p>}
      {kind !== "Note" && kind !== "Safeguarding concern" && <p className="sm-small">The parent is told by the manager, not by an agent.</p>}
      <button type="button" className="sm-btn is-primary is-wide" disabled={!kid || text.trim().length < 4} onClick={save}>Save</button>
    </Section>
  );
}

function Sheet({ sheet, onClose }: { sheet: { kind: "out" | "absent"; child: Child }; onClose: () => void }) {
  const [pick, setPick] = useState("");
  const c = sheet.child;
  const chosen = c.collectors.find((x) => x.name === pick);
  return (
    <div className="sm-sheet" role="dialog" aria-modal="true" aria-label={sheet.kind === "out" ? "Check out" : "Mark absent"}>
      <div className="sm-sheet-scrim" onClick={onClose} />
      <div className="sm-sheet-card">
        <b className="sm-sheet-title">{sheet.kind === "out" ? "Who is collecting " + c.first + "?" : "Why is " + c.first + " absent?"}</b>
        {sheet.kind === "out" ? (
          <>
            {c.collectors.map((x) => (
              <button key={x.name} type="button" className={cls("sm-pick", pick === x.name && "is-on", !x.verified && "is-unverified")} onClick={() => setPick(x.name)}>
                <b>{x.name}</b>
                <span>{x.relation}{x.verified ? "" : " · not verified"}</span>
              </button>
            ))}
            {chosen && !chosen.verified ? (
              <>
                <p className="sm-small is-warn">Do not release {c.first}. Call the primary guardian and tell Gráinne.</p>
                <button type="button" className="sm-btn is-danger is-wide" onClick={() => { blockCollector(c.id, chosen.name); onClose(); }}>Hold and alert manager</button>
              </>
            ) : (
              <button type="button" className="sm-btn is-primary is-wide" disabled={!chosen} onClick={() => { if (chosen) { doCheckOut(c.id, chosen.name); onClose(); } }}>
                {chosen ? "Release to " + chosen.name.split(" ")[0] : "Choose who is collecting"}
              </button>
            )}
          </>
        ) : (
          ["Parent called: unwell", "Parent texted: collected from school", "Appointment"].map((r) => (
            <button key={r} type="button" className="sm-pick" onClick={() => { doAbsent(c.id, r); onClose(); }}>
              <b>{r}</b>
            </button>
          ))
        )}
        <button type="button" className="sm-btn is-ghost is-wide" onClick={onClose}>Cancel</button>
      </div>
    </div>
  );
}

function Section({ title, meta, children }: { title: string; meta?: string; children: ReactNode }) {
  return (
    <section className="sm-sec">
      <div className="sm-sec-head"><b>{title}</b>{meta && <span>{meta}</span>}</div>
      {children}
    </section>
  );
}
