/* Money for the School Kids Aloud demo. Every figure here is derived from the
   fee lines in the shared store, so Finance, the Commercial dashboard and the
   family record always agree. Rates are fictional demo values. */
import { CAMPS, DEMO_DATE, addDays, daysBetween } from "../seed";
import type { SkaState } from "../store";
import type { FeeLine } from "../types";

/** Demo rates only. Not School Kids Aloud's prices. */
export const DEMO_RATES = { afterschool: 26, hourclub: 9, preschool: 18 } as const;
/** Demo ECCE capitation per child per week, for the funding view only. */
export const ECCE_WEEKLY_DEMO = 75;
export const LATE_FEE = { per: 10, minutes: 10, after: "18:00" };
export const WEEKS_PER_MONTH = 52 / 12;

const CHARGE_KINDS: FeeLine["kind"][] = ["Afterschool fees", "Preschool fees", "Camp", "Late collection"];
export const isCharge = (l: FeeLine) => l.amount > 0 && CHARGE_KINDS.includes(l.kind);

/** When a charge falls due: weekly fees a week after the invoice, late fees on the next statement, camps on their first day. */
export function dueOf(l: FeeLine): string {
  if (l.kind === "Late collection") return addDays(l.date, 14);
  if (l.kind === "Camp") {
    const camp = CAMPS.find((c) => c.title === l.ref && c.centreId === l.centreId);
    return camp ? camp.from : addDays(l.date, 14);
  }
  return addDays(l.date, 7);
}

export interface Account {
  familyId: string;
  lines: FeeLine[];
  balance: number;
  charged: number;
  paid: number;
  subsidy: number;
  overdue: number;
  oldestDays: number;
  lastPay: string;
  /** Lines dated after today (future camp bookings and their payments). */
  scheduled: number;
}

/** Lines up to today. Future-dated camp charges and payments are scheduled, not yet on the account. */
const toDate = (s: SkaState, familyId: string) => s.fees.filter((f) => f.familyId === familyId && f.date <= DEMO_DATE);

/** Payments and subsidies are applied to the oldest charges first; what is left past its due date is overdue. */
export function accountOf(s: SkaState, familyId: string): Account {
  const all = s.fees.filter((f) => f.familyId === familyId);
  const lines = toDate(s, familyId).sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  const charges = lines.filter((l) => l.amount > 0).map((l) => ({ due: dueOf(l), left: l.amount })).sort((a, b) => (a.due < b.due ? -1 : 1));
  let credit = -lines.filter((l) => l.amount < 0).reduce((t, l) => t + l.amount, 0);
  for (const c of charges) {
    const use = Math.min(credit, c.left);
    c.left -= use;
    credit -= use;
  }
  const late = charges.filter((c) => c.left > 0.5 && c.due < DEMO_DATE);
  const overdue = late.reduce((t, c) => t + c.left, 0);
  const oldestDays = late.length ? daysBetween(late[0].due, DEMO_DATE) : 0;
  return {
    familyId,
    lines,
    balance: lines.reduce((t, l) => t + l.amount, 0),
    charged: lines.filter((l) => l.amount > 0).reduce((t, l) => t + l.amount, 0),
    paid: -lines.filter((l) => l.kind === "Payment").reduce((t, l) => t + l.amount, 0),
    subsidy: -lines.filter((l) => l.kind === "NCS subsidy" || l.kind === "ECCE" || l.kind === "Credit").reduce((t, l) => t + l.amount, 0),
    overdue,
    oldestDays,
    lastPay: lines.filter((l) => l.kind === "Payment").map((l) => l.date).sort().pop() || "",
    scheduled: all.filter((l) => l.date > DEMO_DATE).reduce((t, l) => t + l.amount, 0),
  };
}

export const accountFamilies = (s: SkaState) => Array.from(new Set(s.fees.map((f) => f.familyId)));
export const accounts = (s: SkaState) => accountFamilies(s).map((id) => accountOf(s, id));
export const overdueAccounts = (s: SkaState) => accounts(s).filter((a) => a.overdue > 0.5).sort((a, b) => b.overdue - a.overdue);

export const AGE_BUCKETS = [
  { id: "1-30", label: "1 to 30 days", min: 1, max: 30 },
  { id: "31-60", label: "31 to 60 days", min: 31, max: 60 },
  { id: "61+", label: "Over 60 days", min: 61, max: 9999 },
];
/** Overdue money by how long it has been due, oldest charge first. */
export function ageing(s: SkaState) {
  const out = AGE_BUCKETS.map((b) => ({ ...b, amount: 0, families: 0 }));
  for (const famId of accountFamilies(s)) {
    const lines = toDate(s, famId);
    const charges = lines.filter((l) => l.amount > 0).map((l) => ({ due: dueOf(l), left: l.amount })).sort((a, b) => (a.due < b.due ? -1 : 1));
    let credit = -lines.filter((l) => l.amount < 0).reduce((t, l) => t + l.amount, 0);
    const hit = new Set<string>();
    for (const c of charges) {
      const use = Math.min(credit, c.left);
      c.left -= use;
      credit -= use;
      if (c.left > 0.5 && c.due < DEMO_DATE) {
        const d = daysBetween(c.due, DEMO_DATE);
        const b = out.find((x) => d >= x.min && d <= x.max)!;
        b.amount += c.left;
        hit.add(b.id);
      }
    }
    hit.forEach((id) => out.find((x) => x.id === id)!.families++);
  }
  return out;
}

const inRange = (d: string, from: string, to: string) => d >= from && d <= to;
export function billed(s: SkaState, from: string, to: string) {
  return s.fees.filter((l) => isCharge(l) && inRange(l.date, from, to)).reduce((t, l) => t + l.amount, 0);
}
export function collected(s: SkaState, from: string, to: string) {
  return -s.fees.filter((l) => l.kind === "Payment" && inRange(l.date, from, to)).reduce((t, l) => t + l.amount, 0);
}
export function subsidised(s: SkaState, from: string, to: string) {
  return -s.fees.filter((l) => (l.kind === "NCS subsidy" || l.kind === "ECCE") && inRange(l.date, from, to)).reduce((t, l) => t + l.amount, 0);
}
export function lateFees(s: SkaState) {
  const lines = s.fees.filter((l) => l.kind === "Late collection");
  return { count: lines.length, amount: lines.reduce((t, l) => t + l.amount, 0), lines };
}

/** The six invoiced weeks in the demo (Mondays). */
export const WEEKS = Array.from({ length: 6 }, (_, i) => addDays("2026-11-02", i * 7));
export function weekly(s: SkaState) {
  return WEEKS.map((w) => {
    const end = addDays(w, 6);
    const care = s.fees.filter((l) => (l.kind === "Afterschool fees" || l.kind === "Preschool fees") && inRange(l.date, w, end)).reduce((t, l) => t + l.amount, 0);
    const camps = s.fees.filter((l) => l.kind === "Camp" && inRange(l.date, w, end)).reduce((t, l) => t + l.amount, 0);
    const late = s.fees.filter((l) => l.kind === "Late collection" && inRange(l.date, w, end)).reduce((t, l) => t + l.amount, 0);
    return { week: w, care, camps, late, total: care + camps + late, collected: collected(s, w, end) };
  });
}

/** Funding expected from the records on file: NCS from each award, ECCE at the demo capitation. */
export function fundingExpected(s: SkaState) {
  const ncs = s.funding.filter((f) => f.scheme !== "ECCE");
  const ecce = s.funding.filter((f) => f.scheme === "ECCE");
  const ncsWeek = ncs.reduce((t, f) => t + f.weekly, 0);
  const ecceWeek = ecce.length * ECCE_WEEKLY_DEMO;
  return { ncs: ncs.length, ecce: ecce.length, ncsWeek, ecceWeek, monthly: (ncsWeek + ecceWeek) * WEEKS_PER_MONTH };
}

/** Weekly fee the family pays before subsidy, from its enrolments. */
export const weeklyFeeOf = (s: SkaState, familyId: string) =>
  s.enrolments.filter((e) => e.familyId === familyId && (e.status === "active" || e.status === "starting")).reduce((t, e) => t + e.weeklyFee, 0);

/** Average weekly afterschool fee across active places, used to value empty places. */
export function avgWeeklyAfterschool(s: SkaState) {
  const e = s.enrolments.filter((x) => x.service === "afterschool" && x.status === "active");
  return e.length ? e.reduce((t, x) => t + x.weeklyFee, 0) / e.length : DEMO_RATES.afterschool * 4;
}
