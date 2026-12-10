/* Pieces shared by the Childcare tabs and the staff mobile workspace. */
import { useState } from "react";
import { Btn, Chip, Drawer } from "../../components/ui";
import { CENTRES, DEMO_DATE, centreById } from "../seed";
import type { SkaState } from "../store";
import type { Attendance, CentreId, Child } from "../types";
import { Field, cls } from "../ui";
import { blockCollector, doAbsent, doCheckOut } from "./actions";
import "./childcare.css";

export function CentreDot({ id }: { id?: string }) {
  const c = centreById(id);
  return <span className="sk-centre-dot" style={{ background: c?.colour || "var(--faint)" }} aria-hidden="true" />;
}

export interface TodayRow {
  child: Child;
  att: Attendance;
  centreId: CentreId;
}
/** Today's register: every child with an attendance line for 15 December, filtered by centre. */
export function todayRows(s: SkaState, centre: string): TodayRow[] {
  return s.attendance
    .filter((a) => a.date === DEMO_DATE)
    .map((a) => {
      const child = s.children.find((c) => c.id === a.childId)!;
      return { child, att: a, centreId: (child?.centreId || "castleknock") as CentreId };
    })
    .filter((r) => r.child && (centre === "all" || r.centreId === centre));
}
export const isPreschool = (s: SkaState, childId: string) => s.enrolments.some((e) => e.childId === childId && e.service === "preschool");

const STATE: Record<Attendance["state"], [string, "ok" | "neutral" | "warn" | "info"]> = {
  in: ["In", "ok"], expected: ["Expected", "info"], absent: ["Absent", "neutral"], out: ["Collected", "neutral"],
};
export function AttChip({ state }: { state: Attendance["state"] }) {
  const [l, t] = STATE[state];
  return <Chip tone={t}>{l}</Chip>;
}

export const managerOf = (c: CentreId) => centreById(c)!.managerId;
export const centreList = (filter: string) => CENTRES.filter((c) => filter === "all" || c.id === filter);

/* ── check-out: only to a collector on the child's verified list ───────── */
export function CheckoutSheet({ child, onClose }: { child: Child | null; onClose: () => void }) {
  const [pick, setPick] = useState<string>("");
  if (!child) return null;
  const chosen = child.collectors.find((c) => c.name === pick);
  return (
    <Drawer open={!!child} onClose={onClose} title={"Check out " + child.first + " " + child.last} sub="Release only to someone on the verified list. Staff confirm this; it is never inferred.">
      <div className="cc-collectors" role="radiogroup" aria-label="Who is collecting">
        {child.collectors.map((c) => (
          <button key={c.name} type="button" role="radio" aria-checked={pick === c.name} className={cls("cc-collector", pick === c.name && "is-on", !c.verified && "is-unverified")} onClick={() => setPick(c.name)}>
            <span className="cc-collector-name">{c.name}</span>
            <span className="cc-collector-rel">{c.relation} · {c.phone}</span>
            {c.verified ? <Chip tone="ok">Verified</Chip> : <Chip tone="warn">Not verified</Chip>}
          </button>
        ))}
      </div>
      {chosen && !chosen.verified && (
        <div className="sk-note is-warn cc-gap">
          <b>Do not release.</b> {chosen.name} is listed but not verified. Call the primary guardian to confirm, and ask the centre manager to update the record before {child.first} leaves.
        </div>
      )}
      <div className="cc-sheet-actions">
        <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
        {chosen && !chosen.verified ? (
          <Btn variant="danger" onClick={() => { blockCollector(child.id, chosen.name); onClose(); }}>Hold and alert manager</Btn>
        ) : (
          <Btn variant="primary" disabled={!chosen} onClick={() => { if (chosen) { doCheckOut(child.id, chosen.name); onClose(); } }}>
            {chosen ? "Release to " + chosen.name.split(" ")[0] : "Choose a collector"}
          </Btn>
        )}
      </div>
    </Drawer>
  );
}

const REASONS = ["Parent called: unwell", "Parent texted: collected from school", "Appointment", "Not at school today"];
export function AbsentSheet({ child, onClose }: { child: Child | null; onClose: () => void }) {
  const [reason, setReason] = useState(REASONS[0]);
  const [other, setOther] = useState("");
  if (!child) return null;
  return (
    <Drawer open={!!child} onClose={onClose} title={"Mark " + child.first + " absent"} sub="Record who told you, so the register shows why a child was not collected.">
      <div className="cc-reasons">
        {REASONS.map((r) => (
          <button key={r} type="button" className={cls("cc-reason", reason === r && "is-on")} onClick={() => setReason(r)}>{r}</button>
        ))}
      </div>
      <Field label="Anything to add" hint="Optional">
        <input value={other} onChange={(e) => setOther(e.target.value)} placeholder="For example: mum rang the centre phone at 12:40" />
      </Field>
      <div className="cc-sheet-actions">
        <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
        <Btn variant="primary" onClick={() => { doAbsent(child.id, reason + (other ? ". " + other : "")); onClose(); }}>Mark absent</Btn>
      </div>
    </Drawer>
  );
}

/** The line every staffing view carries. */
export const RATIO_CAVEAT = "Ratios here are calculated from the configured ratio and the rota. They support a manager's judgement; they are not proof of compliance.";
