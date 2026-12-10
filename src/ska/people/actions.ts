/* People actions that the shared action set does not cover. Each one changes
   the store, writes the audit log and confirms with a toast. Nothing here
   decides on a person's suitability or moves anyone without a manager. */
import { DEMO_DATE, addDays, centreById, empName, fmtDate } from "../seed";
import { actor, log, nextId, toast, update } from "../store";
import { assignCover, decideLeave, recordAbsence } from "../actions";
import type { CentreId } from "../types";

/** Workforce exception handling: record the absence; the recalculation and any proposal come from recordAbsence. */
export function absence(shiftId: string, empId: string, reason: string) {
  recordAbsence(shiftId, reason || "Absence reported");
  toast("Absence recorded for " + empName(empId) + ". Coverage recalculated.", "info");
}

/** Only a manager or the executive confirms cover. */
export function confirmCover(centreId: CentreId, date: string, empId: string) {
  assignCover(centreId, date, empId);
  toast(empName(empId) + " confirmed as cover at " + centreById(centreId)!.name + " on " + fmtDate(date, true));
}

/** Anyone else can only ask the centre manager to confirm. */
export function askManager(centreId: CentreId, date: string, empId: string) {
  const c = centreById(centreId)!;
  update((d) => {
    d.tasks.unshift({ id: nextId(d, "TSK"), done: false, title: "Confirm " + empName(empId) + " as cover at " + c.name + ", " + fmtDate(date, true),
      centreId, ref: empId, assignee: c.managerId, due: date, source: actor(d) });
    log(d, { who: actor(d), kind: "team", text: "Asked " + empName(c.managerId) + " to confirm " + empName(empId) + " as cover on " + fmtDate(date, true), ref: empId, centreId });
  });
  toast("Sent to " + empName(c.managerId) + " to confirm", "info");
}

export function leave(id: string, approve: boolean, empId: string) {
  decideLeave(id, approve);
  toast((approve ? "Approved" : "Declined") + " leave for " + empName(empId), approve ? "ok" : "info");
}

export function approveTimesheet(empId: string, week = "2026-12-14") {
  update((d) => {
    const t = d.timesheets.find((x) => x.empId === empId && x.week === week);
    if (!t) return;
    t.status = "approved";
    log(d, { who: actor(d), kind: "team", text: "Approved timesheet for " + empName(empId) + ", week of " + fmtDate(week), ref: empId });
  });
  toast("Timesheet approved for " + empName(empId));
}
export function approveCentreTimesheets(ids: string[], label: string, week = "2026-12-14") {
  let n = 0;
  update((d) => {
    d.timesheets.forEach((t) => {
      if (t.week === week && ids.includes(t.empId) && t.status === "open") {
        t.status = "approved";
        n++;
      }
    });
    log(d, { who: actor(d), kind: "team", text: "Approved " + n + " timesheets for " + label + ", week of " + fmtDate(week) });
  });
  toast(n ? "Approved " + n + " timesheets for " + label : "Nothing open to approve for " + label, n ? "ok" : "info");
}
export function queryTimesheet(empId: string, week = "2026-12-14") {
  update((d) => {
    const t = d.timesheets.find((x) => x.empId === empId && x.week === week);
    if (t) t.note = (t.note ? t.note + ". " : "") + "Queried by " + actor(d);
    d.tasks.unshift({ id: nextId(d, "TSK"), done: false, title: "Explain timesheet variance, week of " + fmtDate(week), ref: empId, assignee: empId, due: addDays(DEMO_DATE, 2), source: actor(d) });
    log(d, { who: actor(d), kind: "team", text: "Queried the timesheet variance for " + empName(empId), ref: empId });
  });
  toast("Query sent to " + empName(empId), "info");
}

export const refresherTitle = (empId: string, what: string) => "Book " + what.toLowerCase() + " for " + empName(empId);
export function bookRefresher(empId: string, what: string, centreId?: CentreId | "head") {
  update((d) => {
    d.tasks.unshift({ id: nextId(d, "TSK"), done: false, title: refresherTitle(empId, what), centreId, ref: empId, assignee: "e-02", due: addDays(DEMO_DATE, 7), source: actor(d) });
    log(d, { who: actor(d), kind: "team", text: "Requested " + what.toLowerCase() + " for " + empName(empId), ref: empId });
  });
  toast(what + " requested for " + empName(empId) + ". Sinéad has the task.");
}
export function remindPolicy(empIds: string[], policy: string) {
  update((d) => {
    log(d, { who: actor(d), kind: "team", text: "Reminded " + empIds.length + " staff to read " + policy + " (simulated message)" });
  });
  toast("Reminder prepared for " + empIds.length + " staff. Simulated, nothing was sent.", "info");
}

/* recruitment: kept for the session; every move is written to the audit log */
export function logRecruitment(text: string, ref?: string) {
  update((d) => log(d, { who: actor(d), kind: "team", text, ref }));
  toast(text, "info");
}
