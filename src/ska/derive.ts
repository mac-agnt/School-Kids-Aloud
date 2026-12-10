import { accountOf, overdueAccounts } from "./finance/money";
/* Read-only answers worked out from the store. Every number on every screen
   comes through here (or straight from the records), so totals always agree. */
import { CENTRES, DEMO_DATE, SESSIONS, addDays, centreById, dayOf, daysBetween, empName, sessionFor } from "./seed";
import type { SkaState } from "./store";
import type { Application, CentreId, Day, Employee, Registration, ServiceId } from "./types";

/* ── lookups ───────────────────────────────────────────────────────────── */
export const fam = (s: SkaState, id?: string) => s.families.find((f) => f.id === id);
export const child = (s: SkaState, id?: string) => s.children.find((c) => c.id === id);
export const guardiansOf = (s: SkaState, familyId: string) => s.guardians.filter((g) => g.familyId === familyId);
export const primaryOf = (s: SkaState, familyId: string) => s.guardians.find((g) => g.familyId === familyId && g.primary) || guardiansOf(s, familyId)[0];
export const kidsOf = (s: SkaState, familyId: string) => s.children.filter((c) => c.familyId === familyId);
export const app = (s: SkaState, id?: string) => s.applications.find((a) => a.id === id);
export const appsOf = (s: SkaState, familyId: string) => s.applications.filter((a) => a.familyId === familyId);
export const emp = (s: SkaState, id?: string) => s.employees.find((e) => e.id === id);
export const childName = (s: SkaState, id?: string) => {
  const c = child(s, id);
  return c ? c.first + " " + c.last : "";
};
export const familyLabel = (s: SkaState, id?: string) => {
  const f = fam(s, id);
  return f ? "The " + f.name + " family" : "";
};
export const guardianName = (s: SkaState, id?: string) => {
  const g = s.guardians.find((x) => x.id === id);
  return g ? g.first + " " + g.last : "";
};
export const centreName = (id?: string) => centreById(id)?.name || (id === "head" ? "Head office" : "");
export { empName };
export const serviceLabel = (s: ServiceId) => ({ afterschool: "Afterschool", hourclub: "Hour Club", preschool: "Preschool (ECCE)", camp: "Camp" })[s];

/* ── capacity: places = enrolments, never children in the room ─────────── */
export interface Places {
  capacity: number;
  confirmed: number;
  reserved: number;
  available: number;
  occupancy: number;
}
export function places(s: SkaState, sessionId: string): Places {
  const ses = SESSIONS.find((x) => x.id === sessionId)!;
  const confirmed = s.enrolments.filter((e) => e.sessionId === sessionId && (e.status === "active" || e.status === "starting")).length;
  const reserved = s.offers.filter((o) => {
    if (o.sessionId !== sessionId) return false;
    if (o.status === "reserved" || o.status === "sent") return true;
    if (o.status !== "accepted") return false;
    const a = app(s, o.appId);
    return !!a && a.stage !== "enrolled";
  }).length;
  return { capacity: ses.capacity, confirmed, reserved, available: Math.max(0, ses.capacity - confirmed - reserved), occupancy: confirmed / ses.capacity };
}
export const centrePlaces = (s: SkaState, c: CentreId, service: "afterschool" | "preschool" = "afterschool", intake = "January 2027") => places(s, sessionFor(c, service, intake).id);
export function groupPlaces(s: SkaState, intake = "January 2027"): Places {
  const rows = CENTRES.map((c) => centrePlaces(s, c.id, "afterschool", intake));
  const t = rows.reduce((a, r) => ({ capacity: a.capacity + r.capacity, confirmed: a.confirmed + r.confirmed, reserved: a.reserved + r.reserved, available: a.available + r.available, occupancy: 0 }),
    { capacity: 0, confirmed: 0, reserved: 0, available: 0, occupancy: 0 });
  t.occupancy = t.confirmed / t.capacity;
  return t;
}

/* ── pipeline ──────────────────────────────────────────────────────────── */
export const OPEN_STAGES = ["new", "contacted", "waitlist"] as const;
export const isOpen = (a: Application) => (OPEN_STAGES as readonly string[]).includes(a.stage);
export function funnel(s: SkaState) {
  const by = (st: string[]) => s.applications.filter((a) => st.includes(a.stage)).length;
  return {
    enquiries: s.applications.length,
    open: by(["new", "contacted", "waitlist"]),
    newCount: by(["new"]),
    waitlist: by(["waitlist"]),
    offered: by(["offered"]),
    registration: by(["registration", "accepted"]),
    enrolled: by(["enrolled"]),
    lost: by(["declined", "withdrawn"]),
  };
}
/** Enquiries with no contact for two working days or more. */
export const awaitingFollowUp = (s: SkaState) => s.applications.filter((a) => (a.stage === "new" || a.stage === "contacted") && daysBetween(a.lastContact, DEMO_DATE) >= 2);

/* The configured matching rules. Staff approve every offer; these only rank. */
export const MATCH_RULES = [
  { id: "sibling", label: "Siblings of enrolled children first", on: true },
  { id: "date", label: "Then the date the family joined the list", on: true },
  { id: "days", label: "Requested days must fit the free place", on: true },
  { id: "school", label: "Children at the centre's own school before other schools", on: false },
];
export function waitlist(s: SkaState, centreId?: CentreId, service?: ServiceId, intake?: string) {
  const list = s.applications.filter((a) => a.stage === "waitlist" && (!centreId || a.centreId === centreId) && (!service || a.service === service) && (!intake || a.intake === intake));
  const ranked = list.slice().sort((a, b) => (a.sibling === b.sibling ? a.created.localeCompare(b.created) : a.sibling ? -1 : 1));
  return ranked.map((a) => ({ app: a, position: ranked.filter((x) => x.centreId === a.centreId && x.service === a.service && x.intake === a.intake).indexOf(a) + 1 }));
}
export function matchReasons(s: SkaState, a: Application): string[] {
  const out: string[] = [];
  if (a.sibling) out.push("Sibling already enrolled");
  out.push("On the list since " + fmt(a.created));
  out.push(a.days.length + " days: " + a.days.join(", "));
  const p = centrePlaces(s, a.centreId, a.service === "preschool" ? "preschool" : "afterschool", a.intake);
  out.push(p.available ? p.available + " place" + (p.available === 1 ? "" : "s") + " free at " + centreName(a.centreId) : "No place free yet at " + centreName(a.centreId));
  return out;
}
const fmt = (iso: string) => {
  const M = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const d = new Date(iso.slice(0, 10) + "T12:00:00Z");
  return d.getUTCDate() + " " + M[d.getUTCMonth()] + (d.getUTCFullYear() !== 2026 ? " " + d.getUTCFullYear() : "");
};

/* ── registration completeness ─────────────────────────────────────────── */
export const REQUIRED_POLICIES = (service: ServiceId) => (service === "preschool" ? ["POL-02", "POL-03", "POL-06", "POL-08"] : ["POL-02", "POL-03", "POL-06"]);
export function regProgress(s: SkaState, r: Registration) {
  const a = app(s, r.appId);
  const req = r.fields.filter((f) => f.required);
  const filled = req.filter((f) => f.value).length;
  const reused = r.fields.filter((f) => f.source === "enquiry" || f.source === "family").length;
  const policies = REQUIRED_POLICIES(a?.service || "afterschool").map((id) => {
    const p = s.policies.find((x) => x.id === id)!;
    return { policy: p, ok: (r.acks[id] || 0) >= p.version };
  });
  const missing = req.filter((f) => !f.value).map((f) => f.label);
  const done = filled === req.length && policies.every((p) => p.ok);
  return { filled, total: req.length, reused, missing, policies, done, pct: Math.round(((filled + policies.filter((p) => p.ok).length) / (req.length + policies.length)) * 100) };
}

/* ── attendance and staffing ───────────────────────────────────────────── */
export function expectedOn(s: SkaState, c: CentreId, date: string) {
  return s.enrolments.filter((e) => e.centreId === c && e.service === "afterschool" && (e.status === "active" || (e.status === "starting" && e.start <= date)) && e.days.includes(dayOf(date) as Day));
}
const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
export const SLOTS = ["13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30", "17:00", "17:30"];
/** How many of the day's children are usually in the room at a time: infants arrive first, everyone has gone by six. */
const ARRIVAL_CURVE: Record<string, number> = { "13:00": 0, "13:30": 0.32, "14:00": 0.4, "14:30": 0.94, "15:00": 1, "15:30": 1, "16:00": 0.97, "16:30": 0.86, "17:00": 0.62, "17:30": 0.3 };
export function coverage(s: SkaState, c: CentreId, date: string) {
  const ses = sessionFor(c);
  const kids = expectedOn(s, c, date).length;
  const shifts = s.shifts.filter((x) => x.centreId === c && x.date === date && x.status !== "absent" && toMin(x.start) >= 12 * 60);
  const slots = SLOTS.map((t) => {
    const m = toMin(t);
    const children = Math.round(kids * ARRIVAL_CURVE[t]);
    const staff = shifts.filter((x) => toMin(x.start) <= m && toMin(x.end) > m).length;
    const required = Math.ceil(children / ses.ratio);
    return { t, children, staff, required, short: staff < required };
  });
  const gaps = slots.filter((x) => x.short);
  return { kids, ratio: ses.ratio, slots, gaps, peakRequired: Math.max(...slots.map((x) => x.required)), peakStaff: Math.min(...slots.filter((x) => x.children > 0).map((x) => x.staff)), short: gaps.length > 0,
    window: gaps.length ? gaps[0].t + " to " + addMins(gaps[gaps.length - 1].t, 30) : "" };
}
const addMins = (t: string, n: number) => {
  const m = toMin(t) + n;
  return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
};
export function staffingExceptions(s: SkaState, dates: string[]) {
  const out: { centreId: CentreId; date: string; kids: number; staff: number; required: number; window: string }[] = [];
  dates.forEach((date) => CENTRES.forEach((c) => {
    const cov = coverage(s, c.id, date);
    if (cov.short) {
      const worst = cov.gaps.reduce((a, b) => (b.required - b.staff > a.required - a.staff ? b : a));
      out.push({ centreId: c.id, date, kids: cov.kids, staff: worst.staff, required: worst.required, window: cov.window });
    }
  }));
  return out;
}
/** Who could cover a gap: free that day, not needed at their own centre, qualified, close enough. */
export function coverOptions(s: SkaState, c: CentreId, date: string) {
  const day = dayOf(date) as Day;
  const busy = new Set(s.shifts.filter((x) => x.date === date && x.status !== "absent" && toMin(x.start) >= 12 * 60).map((x) => x.empId));
  const absent = new Set(s.shifts.filter((x) => x.date === date && x.status === "absent").map((x) => x.empId));
  const MINUTES: Record<string, number> = { Ashtown: 9, Blanchardstown: 11, Clonsilla: 10, Castleknock: 4, Carpenterstown: 8, Cabra: 16, Phibsborough: 19, Glasnevin: 21, Pelletstown: 12, "Navan Road": 13, Finglas: 18 };
  return s.employees
    .filter((e) => e.centreId !== "head" && e.centreId !== c && !busy.has(e.id) && !absent.has(e.id))
    .map((e: Employee) => {
      const available = e.availability.includes(day);
      const ownCov = e.centreId !== "head" ? coverage(s, e.centreId as CentreId, date) : null;
      const leavesShort = !!ownCov && busy.has(e.id) && ownCov.peakStaff - 1 < ownCov.peakRequired;
      const firstAidOk = e.firstAid > date;
      const vettingOk = e.garda.status === "Vetted";
      const travel = MINUTES[e.homeArea] ?? 15;
      const score = (available ? 40 : 0) + (firstAidOk ? 20 : 0) + (vettingOk ? 25 : 0) + (e.role.includes("Relief") ? 10 : 0) - travel;
      const notes = [available ? "Available " + day : "Not usually available " + day, vettingOk ? "Garda vetting current" : "Garda vetting renewal due", firstAidOk ? "First aid current" : "First aid expired", travel + " min from " + e.homeArea];
      return { emp: e, available, firstAidOk, vettingOk, travel, leavesShort, score, notes, suitable: available && vettingOk && firstAidOk && !leavesShort };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
}

/* ── money (fictional demo figures) ────────────────────────────────────── */
/** One definition of money for every screen: Finance, the Commercial dashboard, records, answers and the portal. */
export const balanceOf = (s: SkaState, familyId: string) => accountOf(s, familyId).balance;
/** Families with an overdue amount: charges past their due date after payments and subsidy are applied. */
export function outstanding(s: SkaState) {
  return overdueAccounts(s).map((a) => ({ familyId: a.familyId, balance: a.overdue, lastPay: a.lastPay, days: a.oldestDays }));
}
export const eur = (n: number) => (n < 0 ? "−" : "") + "€" + Math.abs(Math.round(n)).toLocaleString("en-IE");

/* ── compliance ────────────────────────────────────────────────────────── */
export function ackGaps(s: SkaState, policyId: string) {
  const p = s.policies.find((x) => x.id === policyId)!;
  const audience = p.audience === "staff" ? s.employees.map((e) => e.id)
    : s.families.filter((f) => s.enrolments.some((e) => e.familyId === f.id && (e.status === "active" || e.status === "starting") && (p.service === "all" || p.service === e.service || (p.service === "afterschool" && e.service === "afterschool")))).map((f) => f.id)
      .concat(p.audience === "both" ? s.employees.map((e) => e.id) : []);
  const current = new Set(s.acks.filter((a) => a.policyId === policyId && a.version >= p.version).map((a) => a.who));
  return { policy: p, audience: audience.length, done: audience.filter((id) => current.has(id)).length, missing: audience.filter((id) => !current.has(id)) };
}
export function trainingFlags(s: SkaState) {
  const soon = addDays(DEMO_DATE, 60);
  const out: { empId: string; what: string; date: string; tone: "warn" | "bad" }[] = [];
  s.employees.forEach((e) => {
    if (e.firstAid <= soon) out.push({ empId: e.id, what: "First aid expires", date: e.firstAid, tone: e.firstAid <= addDays(DEMO_DATE, 21) ? "bad" : "warn" });
    if (e.garda.status !== "Vetted") out.push({ empId: e.id, what: "Garda vetting renewal due", date: e.garda.date, tone: "bad" });
    if (daysBetween(e.childrenFirst, DEMO_DATE) > 3 * 365) out.push({ empId: e.id, what: "Children First refresher overdue", date: e.childrenFirst, tone: "warn" });
  });
  return out;
}

/* ── people coming and going ───────────────────────────────────────────── */
export const starters = (s: SkaState) => s.enrolments.filter((e) => e.status === "starting").sort((a, b) => a.start.localeCompare(b.start));
export const sessionsFor = (c: CentreId) => SESSIONS.filter((x) => x.centreId === c);
