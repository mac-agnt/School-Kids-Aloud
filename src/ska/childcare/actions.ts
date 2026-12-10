/* Childcare actions: collections, the Monday record gap, incidents, policy and
   training follow-ups. Each writes one change, leaves an audit line and shows
   a toast. Nothing here is decided by an agent: every call is a staff tap. */
import { DEMO_DATE, addDays, centreById, empName, YESTERDAY_GAP } from "../seed";
import { actor, getState, log, nextId, nowIso, toast, update, type SkaState } from "../store";
import { checkIn, checkOut, markAbsent } from "../actions";
import type { CentreId, Incident, Task } from "../types";

const time = (d: SkaState) => nowIso(d).slice(11, 16);
const childFirst = (d: SkaState, id: string) => {
  const c = d.children.find((x) => x.id === id);
  return c ? c.first + " " + c.last : id;
};
function addTask(d: SkaState, t: Omit<Task, "id" | "done">) {
  const id = nextId(d, "TSK");
  d.tasks.unshift({ id, done: false, ...t });
  return id;
}

/* ── attendance, with feedback ─────────────────────────────────────────── */
export function doCheckIn(childId: string) {
  checkIn(childId);
  toast(childFirst(getState(), childId) + " checked in at " + time(getState()));
}
export function doCheckOut(childId: string, collector: string) {
  checkOut(childId, collector);
  toast(childFirst(getState(), childId) + " checked out to " + collector);
}
export function doAbsent(childId: string, reason: string) {
  markAbsent(childId, reason);
  toast(childFirst(getState(), childId) + " marked absent", "info");
}
/** An unverified collector arrived. Staff do not release the child; the manager is told and the guardian called. */
export function blockCollector(childId: string, collector: string) {
  update((d) => {
    const c = d.children.find((x) => x.id === childId);
    log(d, { who: actor(d), kind: "exception", text: "Held " + childFirst(d, childId) + ": " + collector + " is not a verified collector. Calling the primary guardian.", ref: childId, centreId: c?.centreId });
    addTask(d, { title: "Verify collector " + collector + " for " + childFirst(d, childId), centreId: c?.centreId, ref: childId, assignee: c?.centreId ? centreById(c.centreId)!.managerId : "e-04", due: DEMO_DATE, source: actor(d) });
  });
  toast("Child held. Call the primary guardian before releasing.", "warn");
}

/* ── the Monday record gap: a manager confirms it by hand ──────────────── */
export const GAP_TASK = "TSK-08";
export function resolveGap(outAt: string, collector: string, note: string) {
  update((d) => {
    const t = d.tasks.find((x) => x.id === GAP_TASK);
    if (t) t.done = true;
    log(d, { who: actor(d), kind: "team", text: "Confirmed Monday check-out for " + childFirst(d, YESTERDAY_GAP.childId) + " at " + outAt + " to " + collector + " (manual entry" + (note ? ": " + note : "") + ")", ref: YESTERDAY_GAP.childId, centreId: "pelletstown" });
  });
  toast("Monday's record completed and marked as a manual entry");
}

/* ── school collections ────────────────────────────────────────────────── */
export function confirmHandover(groupId: string, childIds: string[], staffId: string) {
  update((d) => {
    let n = 0;
    childIds.forEach((id) => {
      let ev = d.collections.find((c) => c.groupId === groupId && c.childId === id && c.date === DEMO_DATE);
      if (!ev) d.collections.push((ev = { groupId, childId: id, date: DEMO_DATE, state: "expected" }));
      if (ev.state !== "expected" && ev.state !== "exception") return;
      ev.state = "handed_over";
      ev.at = time(d);
      ev.by = staffId;
      n += 1;
      const a = d.attendance.find((x) => x.childId === id && x.date === DEMO_DATE);
      if (a && a.state === "expected") {
        a.state = "in";
        a.inAt = time(d);
        a.by = actor(d);
      }
    });
    log(d, { who: actor(d), kind: "team", text: "Confirmed handover of " + n + " children (" + groupId + ") with " + empName(staffId), ref: groupId });
  });
  toast("Handover confirmed and register updated");
}
export function markCollected(groupId: string, childId: string, staffId: string) {
  confirmHandover(groupId, [childId], staffId);
}
/** A child was not at the classroom door. Raised to the manager; never closed automatically. */
export function escalateCollection(groupId: string, childId: string, centreId: CentreId) {
  update((d) => {
    const ev = d.collections.find((c) => c.groupId === groupId && c.childId === childId && c.date === DEMO_DATE);
    if (ev) {
      ev.state = "exception";
      ev.at = time(d);
      ev.note = "Not at handover. Escalated to manager.";
    }
    addTask(d, { title: "Locate " + childFirst(d, childId) + ": not at " + groupId + " handover", centreId, ref: childId, assignee: centreById(centreId)!.managerId, due: DEMO_DATE, source: actor(d) });
    log(d, { who: actor(d), kind: "exception", text: childFirst(d, childId) + " was not at the " + groupId + " handover. Manager and school office contacted.", ref: childId, centreId });
  });
  toast("Escalated to the centre manager. A person must close this.", "warn");
}
export function notifiedAbsent(groupId: string, childId: string, reason: string) {
  update((d) => {
    const ev = d.collections.find((c) => c.groupId === groupId && c.childId === childId && c.date === DEMO_DATE);
    if (ev) ev.state = "absent_notified";
  });
  doAbsent(childId, reason);
}

/* ── incidents ─────────────────────────────────────────────────────────── */
export interface IncidentInput {
  childId: string;
  centreId: CentreId;
  kind: Incident["kind"] | "Safeguarding concern";
  summary: string;
  parentInformed: boolean;
}
export function recordIncident(inp: IncidentInput): string {
  let id = "";
  const safeguarding = inp.kind === "Safeguarding concern";
  update((d) => {
    const e = d.employees.find((x) => x.first + " " + x.last === actor(d));
    if (safeguarding) {
      // Routed to the Designated Liaison Person route: the manager. No agent sees or acts on it.
      id = nextId(d, "SG");
      addTask(d, { title: "Safeguarding concern recorded: review today", centreId: inp.centreId, ref: id, assignee: centreById(inp.centreId)!.managerId, due: DEMO_DATE, source: "Recorded by " + actor(d) });
      log(d, { who: actor(d), kind: "exception", text: "Safeguarding concern recorded and routed to the centre manager. Details restricted.", ref: id, centreId: inp.centreId });
      return;
    }
    id = nextId(d, inp.kind === "Medication" ? "MED" : "INC");
    d.incidents.unshift({ id, childId: inp.childId, centreId: inp.centreId, date: DEMO_DATE, kind: inp.kind as Incident["kind"], summary: inp.summary, recordedBy: e?.id || actor(d), parentInformed: inp.parentInformed, status: "open" });
    if (!inp.parentInformed) addTask(d, { title: "Inform parent about " + id, centreId: inp.centreId, ref: id, assignee: centreById(inp.centreId)!.managerId, due: DEMO_DATE, source: actor(d) });
    log(d, { who: actor(d), kind: "team", text: "Recorded " + inp.kind.toLowerCase() + " " + id + " for " + childFirst(d, inp.childId), ref: id, centreId: inp.centreId });
  });
  toast(safeguarding ? "Recorded and sent to the centre manager only" : "Incident " + id + " recorded");
  return id;
}
export function closeIncident(id: string) {
  update((d) => {
    const i = d.incidents.find((x) => x.id === id);
    if (!i) return;
    i.status = "closed";
    i.parentInformed = true;
    d.tasks.filter((t) => t.ref === id).forEach((t) => (t.done = true));
    log(d, { who: actor(d), kind: "team", text: "Closed " + id + " after follow-up with the family", ref: id, centreId: i.centreId });
  });
  toast(id + " closed");
}

/* ── compliance follow-ups ─────────────────────────────────────────────── */
export function remindPolicy(policyId: string, count: number) {
  update((d) => {
    const p = d.policies.find((x) => x.id === policyId);
    d.proposals.unshift({ id: nextId(d, "PRP"), agentId: "compliance", title: "Send " + p?.title + " v" + p?.version + " reminder to " + count, detail: "A reminder through the parent channel asking each family to read and acknowledge the new version. Needs your approval before anything is sent.", kind: "policy", ref: policyId, status: "pending", created: nowIso(d) });
    log(d, { who: actor(d), kind: "team", text: "Asked the Compliance Assistant to prepare reminders for " + count + " acknowledgements of " + p?.title, ref: policyId });
  });
  toast("Reminder drafted. It waits in Approvals until someone approves it.", "info");
}
export function trainingTask(empId: string, what: string) {
  update((d) => {
    const e = d.employees.find((x) => x.id === empId);
    if (d.tasks.some((t) => t.ref === empId && !t.done && t.title.startsWith(what))) return;
    addTask(d, { title: what + ": " + (e ? e.first + " " + e.last : empId), centreId: e?.centreId, ref: empId, assignee: "e-02", due: addDays(DEMO_DATE, 7), source: actor(d) });
    log(d, { who: actor(d), kind: "team", text: "Created a follow-up for " + what.toLowerCase() + " (" + empName(empId) + ")", ref: empId });
  });
  toast("Follow-up sent to HR");
}
export function ackStaffPolicy(empId: string, policyId: string) {
  update((d) => {
    const p = d.policies.find((x) => x.id === policyId);
    if (!p) return;
    d.acks = d.acks.filter((a) => !(a.policyId === policyId && a.who === empId));
    d.acks.push({ policyId, who: empId, version: p.version, at: DEMO_DATE });
    log(d, { who: empName(empId), kind: "team", text: "Read and acknowledged " + p.title + " v" + p.version, ref: policyId });
  });
  toast("Acknowledged. Thank you.");
}
export function flagCoverage(centreId: CentreId, date: string, detail: string) {
  update((d) => {
    const title = "Find cover for " + centreById(centreId)!.name + ", " + date;
    if (!d.tasks.some((t) => t.title === title && !t.done))
      addTask(d, { title, centreId, ref: centreId + ":" + date, assignee: centreById(centreId)!.managerId, due: date, source: actor(d) });
    log(d, { who: actor(d), kind: "team", text: "Flagged staffing for review: " + detail, centreId });
  });
  toast("Sent to the centre manager to review", "info");
}
export function quickNote(childId: string, text: string) {
  update((d) => {
    const c = d.children.find((x) => x.id === childId);
    log(d, { who: actor(d), kind: "team", text: "Care note for " + childFirst(d, childId) + ": " + text, ref: childId, centreId: c?.centreId });
  });
  toast("Note saved to the child's record");
}
