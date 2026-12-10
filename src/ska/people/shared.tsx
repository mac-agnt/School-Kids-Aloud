/* Helpers shared by the People tabs and the Workforce dashboard. */
import { CENTRES, DEMO_DATE, WEEK, addDays, dayOf, fmtDate } from "../seed";
import { coverage } from "../derive";
import { can, ROLE_USER, type SkaState } from "../store";
import type { CentreId, Employee, Leave } from "../types";
import { CENTRE_SHORT } from "../ui";

export { WEEK };
export const ROTA_WEEK = WEEK; // Mon 14 to Fri 18 December
export const centreLabel = (id: string) => (id === "head" ? "Head office" : CENTRE_SHORT[id] || id);
export const fullName = (e?: Employee) => (e ? e.first + " " + e.last : "");
export const dayLabel = (iso: string) => dayOf(iso) + " " + fmtDate(iso);
export const centresIn = (filter: string) => CENTRES.filter((c) => filter === "all" || c.id === filter);

export type RoleGroup = "all" | "managers" | "practitioners" | "relief" | "head";
export function roleGroup(e: Employee): Exclude<RoleGroup, "all"> {
  if (e.centreId === "head") return "head";
  if (e.role.includes("Relief")) return "relief";
  if (e.role.includes("Manager")) return "managers";
  return "practitioners";
}

/** Who may confirm cover at a centre: its own manager, or the executive. */
export function canConfirmCover(s: SkaState, centreId: CentreId) {
  if (s.role === "executive") return true;
  return s.role === "manager" && ROLE_USER.manager.centre === centreId;
}
export const canDecideLeave = (s: SkaState) => can("hr", s.role) || s.role === "manager";

/** A week of coverage for one centre. */
export const weekCoverage = (s: SkaState, c: CentreId) => ROTA_WEEK.map((date) => ({ date, cov: coverage(s, c, date) }));

/** Pay bands are fictional and only shown to HR roles. */
export function payBand(e: Employee) {
  if (e.centreId === "head") return "Head office band " + (e.level === "Level 8" ? "C" : "B");
  if (e.role.includes("Manager")) return "Manager band M2";
  if (e.role.includes("Room Leader") || e.role.includes("Special Needs")) return "Practitioner band P3";
  return e.level === "QQI 6" ? "Practitioner band P2" : "Practitioner band P1";
}

/** Fictional food safety training: three-year certificate. */
export function foodSafety(e: Employee, i: number) {
  if (e.centreId === "head") return "";
  return addDays("2024-03-01", (i * 47) % 700);
}
export const plusYears = (iso: string, n: number) => (Number(iso.slice(0, 4)) + n) + iso.slice(4);
export const soon = (iso: string, days = 60) => iso <= addDays(DEMO_DATE, days);
export const past = (iso: string) => iso < DEMO_DATE;

/** Days a leave request covers that fall on a working day. */
export function leaveDays(l: Leave) {
  const out: string[] = [];
  for (let d = l.from; d <= l.to; d = addDays(d, 1)) if (!["Sat", "Sun"].includes(dayOf(d))) out.push(d);
  return out;
}

/** The refresher that answers a training flag. */
export function refresherFor(flag: string) {
  if (flag.startsWith("First aid")) return "First aid refresher";
  if (flag.startsWith("Garda")) return "Garda vetting renewal";
  if (flag.startsWith("Children First")) return "Children First refresher";
  if (flag.startsWith("Manual")) return "Manual handling refresher";
  if (flag.startsWith("Food")) return "Food safety refresher";
  return flag;
}

/** Staff and required at the busiest half hour (most children in the room).
 *  When any half hour is short, the worst short one is reported instead. */
export function peak(cov: { slots: { t: string; children: number; staff: number; required: number; short: boolean }[] }) {
  const short = cov.slots.filter((x) => x.short);
  const pick = short.length
    ? short.reduce((a, b) => { const da = a.required - a.staff, db = b.required - b.staff; return db > da || (db === da && b.children > a.children) ? b : a; })
    : cov.slots.reduce((a, b) => (b.children > a.children ? b : a));
  return { staff: pick.staff, required: pick.required, t: pick.t, children: pick.children };
}
