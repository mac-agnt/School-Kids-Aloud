/* Figures the dashboards share, worked out from the one store so the
   Overview, each dashboard and the module pages always agree. */
import { CENTRES, COLLECTION_GROUPS, DEMO_DATE, WEEK, daysBetween } from "../../seed";
import type { SkaState } from "../../store";
import { ackGaps, centrePlaces, coverage, expectedOn, outstanding, staffingExceptions, trainingFlags } from "../../derive";
import type { CentreId } from "../../types";

export const NOW_SLOT = "14:00"; // 14:25 sits in the 14:00 half hour

export function centreToday(s: SkaState, c: CentreId) {
  const enr = expectedOn(s, c, DEMO_DATE);
  const ids = new Set(enr.map((e) => e.childId));
  const att = s.attendance.filter((a) => a.date === DEMO_DATE && ids.has(a.childId));
  const inRoom = att.filter((a) => a.state === "in").length;
  const absent = att.filter((a) => a.state === "absent").length;
  const gone = att.filter((a) => a.state === "out").length;
  const groups = COLLECTION_GROUPS.filter((g) => g.centreId === c).map((g) => g.id);
  const col = s.collections.filter((x) => x.date === DEMO_DATE && groups.includes(x.groupId));
  const toCollect = col.filter((x) => x.state === "expected").length;
  const handed = col.filter((x) => x.state === "handed_over" || x.state === "collected").length;
  const exceptions = col.filter((x) => x.state === "exception").length;
  const cov = coverage(s, c, DEMO_DATE);
  const now = cov.slots.find((x) => x.t === NOW_SLOT)!;
  const peak = cov.slots.reduce((a, b) => (b.required > a.required ? b : a));
  const incidentsToday = s.incidents.filter((i) => i.centreId === c && i.date === DEMO_DATE).length;
  const incidentsOpen = s.incidents.filter((i) => i.centreId === c && i.status === "open").length;
  return { expected: enr.length, inRoom, absent, gone, toCollect, handed, exceptions, staffNow: now.staff, requiredNow: now.required, peak, cov, incidentsToday, incidentsOpen };
}

/** Remaining days this week (today onwards). */
export const weekAhead = () => WEEK.filter((d) => d >= DEMO_DATE);

export function weekGaps(s: SkaState) {
  return staffingExceptions(s, weekAhead());
}

/** Shift rows marked as cover for a centre and date. */
export const coverOn = (s: SkaState, c: CentreId, date: string) => s.shifts.filter((x) => x.centreId === c && x.date === date && x.status === "cover");

export function complianceSummary(s: SkaState) {
  const pols = s.policies.map((p) => ackGaps(s, p.id)).filter((g) => g.audience > 0);
  const famPols = pols.filter((g) => g.policy.audience !== "staff");
  const ackMissing = pols.reduce((t, g) => t + g.missing.length, 0);
  const flags = trainingFlags(s);
  const vetting = s.employees.filter((e) => e.garda.status !== "Vetted");
  const incidentsOpen = s.incidents.filter((i) => i.status === "open");
  const kids = s.children.filter((c) => c.status === "enrolled" || c.status === "starting");
  const medicalOld = kids.filter((c) => daysBetween(c.medicalConfirmed, DEMO_DATE) > 365);
  const collection = pols.find((g) => g.policy.id === "POL-02");
  return { pols, famPols, ackMissing, flags, vetting, incidentsOpen, medicalOld, kids, collection };
}

export function moneySummary(s: SkaState) {
  const owing = outstanding(s);
  const total = owing.reduce((t, x) => t + x.balance, 0);
  const weekly = s.enrolments.filter((e) => e.status === "active").reduce((t, e) => t + e.weeklyFee, 0);
  const overdue = owing.filter((x) => x.days > 21);
  const fundingFlags = s.funding.filter((f) => f.status !== "active");
  return { owing, total, weekly, overdue, fundingFlags };
}

export function capacityRows(s: SkaState) {
  return CENTRES.map((c) => ({ centre: c, p: centrePlaces(s, c.id) }));
}
