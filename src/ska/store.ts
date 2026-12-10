/* One shared store for the School Kids Aloud demo.
   Every module reads and writes the same records, so a change in Admissions
   shows up in Childcare, Records, the dashboards and the parent portal at once.
   Changes persist in this browser; resetDemo() puts the seed back. */
import { useSyncExternalStore } from "react";
import * as S from "./seed";
import type {
  Ack, Application, Attendance, Automation, CampBooking, Campaign, Child, CollectionEvent, Comm, CentreId, Duplicate, Enrolment,
  Family, FeeLine, Funding, Guardian, Incident, Integration, Leave, LogEvent, Offer, Onboarding, Policy, Proposal, Registration,
  Role, Shift, SkaAgent, Task, Template, Timesheet, Employee,
} from "./types";

export interface SkaState {
  v: number;
  role: Role;
  centre: CentreId | "all";
  families: Family[];
  guardians: Guardian[];
  children: Child[];
  applications: Application[];
  offers: Offer[];
  registrations: Registration[];
  onboarding: Onboarding[];
  enrolments: Enrolment[];
  withdrawals: typeof S.WITHDRAWALS;
  attendance: Attendance[];
  employees: Employee[];
  shifts: Shift[];
  leave: Leave[];
  timesheets: Timesheet[];
  collections: CollectionEvent[];
  campBookings: CampBooking[];
  policies: Policy[];
  acks: Ack[];
  campaigns: Campaign[];
  templates: Template[];
  comms: Comm[];
  fees: FeeLine[];
  funding: Funding[];
  incidents: Incident[];
  tasks: Task[];
  duplicates: Duplicate[];
  automations: Automation[];
  integrations: Integration[];
  agents: SkaAgent[];
  proposals: Proposal[];
  log: LogEvent[];
  /** Minutes past DEMO_TIME the demo clock has moved (actions nudge it on). */
  tick: number;
  seq: number;
}

const KEY = "ska.demo.v3";
const VERSION = 3;

function seedState(): SkaState {
  const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x));
  return {
    v: VERSION, role: "executive", centre: "all",
    families: clone(S.FAMILIES), guardians: clone(S.GUARDIANS), children: clone(S.CHILDREN), applications: clone(S.APPLICATIONS),
    offers: clone(S.OFFERS), registrations: clone(S.REGISTRATIONS), onboarding: clone(S.ONBOARDING), enrolments: clone(S.ENROLMENTS),
    withdrawals: clone(S.WITHDRAWALS), attendance: clone(S.ATTENDANCE), employees: clone(S.EMPLOYEES), shifts: clone(S.SHIFTS), leave: clone(S.LEAVE),
    timesheets: clone(S.TIMESHEETS), collections: clone(S.COLLECTIONS), campBookings: clone(S.CAMP_BOOKINGS), policies: clone(S.POLICIES),
    acks: clone(S.ACKS), campaigns: clone(S.CAMPAIGNS), templates: clone(S.TEMPLATES), comms: clone(S.COMMS), fees: clone(S.FEES),
    funding: clone(S.FUNDING), incidents: clone(S.INCIDENTS), tasks: clone(S.TASKS), duplicates: clone(S.DUPLICATES),
    automations: clone(S.AUTOMATIONS), integrations: clone(S.INTEGRATIONS), agents: clone(S.SKA_AGENTS), proposals: clone(S.PROPOSALS),
    log: clone(S.LOG), tick: 0, seq: 1,
  };
}

function load(): SkaState {
  try {
    const raw = typeof localStorage !== "undefined" ? localStorage.getItem(KEY) : null;
    if (raw) {
      const s = JSON.parse(raw) as SkaState;
      if (s && s.v === VERSION) return s;
    }
  } catch {
    /* a broken save falls back to the seed */
  }
  return seedState();
}

let state: SkaState = load();
const listeners = new Set<() => void>();
let saveTimer: number | undefined;

function emit() {
  listeners.forEach((l) => l());
  if (typeof window === "undefined") return;
  window.clearTimeout(saveTimer);
  saveTimer = window.setTimeout(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* storage full: the demo still works for this session */
    }
  }, 250);
}

export const getState = () => state;
export function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

/** Change the store. The recipe edits a deep copy, so earlier snapshots stay intact. */
export function update(recipe: (draft: SkaState) => void) {
  const draft = structuredClone(state);
  recipe(draft);
  state = draft;
  emit();
}

export function useSka(): SkaState {
  return useSyncExternalStore(subscribe, getState, getState);
}

export function resetDemo() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
  state = seedState();
  emit();
}

/* ── ids, time and the activity log ────────────────────────────────────── */
export function nextId(d: SkaState, prefix: string) {
  d.seq += 1;
  return prefix + "-" + (9000 + d.seq);
}

/** The demo's "now": 15 December 2026, starting at 14:25 and moving on a minute per action. */
export function nowIso(d: SkaState = state) {
  const [h, m] = S.DEMO_TIME.split(":").map(Number);
  const mins = h * 60 + m + d.tick;
  return S.DEMO_DATE + "T" + String(Math.floor(mins / 60) % 24).padStart(2, "0") + ":" + String(mins % 60).padStart(2, "0");
}
export const nowTime = (d: SkaState = state) => nowIso(d).slice(11, 16);

export function log(d: SkaState, e: Omit<LogEvent, "id" | "at">) {
  d.tick += 1;
  d.log.unshift({ id: nextId(d, "L"), at: nowIso(d), ...e });
}

export const ROLE_USER: Record<Role, { name: string; title: string; empId?: string; centre?: CentreId; familyId?: string }> = {
  executive: { name: "Jade Singh", title: "Director" },
  manager: { name: "Gráinne Moran", title: "Centre Manager, Castleknock", empId: "e-16", centre: "castleknock" },
  admissions: { name: "Megan Doherty", title: "Admissions Coordinator", empId: "e-01" },
  practitioner: { name: "Lucy Tierney", title: "Childcare Practitioner, Castleknock", empId: "e-18", centre: "castleknock" },
  hr: { name: "Sinéad Keogh", title: "HR and Payroll Lead", empId: "e-02" },
  finance: { name: "Paul Rafferty", title: "Finance Administrator", empId: "e-03" },
  parent: { name: "Aoife Brennan", title: "Parent", familyId: S.BRENNAN.id },
};
export const actor = (d: SkaState = state) => ROLE_USER[d.role].name;

/* ── access: what each role may see ────────────────────────────────────── */
export type Access = "medical" | "safeguarding" | "finance" | "hr" | "admissions" | "marketing" | "settings" | "workforce";
const MATRIX: Record<Access, Role[]> = {
  medical: ["manager", "practitioner"],
  safeguarding: ["executive", "manager"],
  finance: ["executive", "finance"],
  hr: ["executive", "hr"],
  admissions: ["executive", "admissions", "manager"],
  marketing: ["executive", "admissions"],
  settings: ["executive"],
  workforce: ["executive", "hr", "manager"],
};
export const can = (what: Access, role: Role = state.role) => MATRIX[what].includes(role);
export const ACCESS_MATRIX = MATRIX;

/** Record that someone opened a restricted field. The record of access is the point. */
const accessSeen = new Set<string>();
export function logAccess(what: Access, ref: string, reason: string) {
  // One entry per role, field type and record per session, so re-opening a drawer doesn't flood the log.
  const k = state.role + "|" + what + "|" + ref;
  if (accessSeen.has(k)) return;
  accessSeen.add(k);
  update((d) => log(d, { who: actor(d), kind: "system", text: "Viewed restricted " + what + " details (" + reason + ")", ref }));
}

export function setRole(role: Role) {
  update((d) => {
    d.role = role;
    const u = ROLE_USER[role];
    if (u.centre) d.centre = u.centre;
    else if (role === "executive") d.centre = "all";
  });
}
export function setCentre(c: CentreId | "all") {
  update((d) => {
    d.centre = c;
  });
}

/* ── toasts ────────────────────────────────────────────────────────────── */
export type Toast = { id: number; text: string; tone?: "ok" | "warn" | "info"; undo?: () => void };
let toasts: Toast[] = [];
const toastListeners = new Set<() => void>();
let tn = 0;
export function toast(text: string, tone: Toast["tone"] = "ok", undo?: () => void) {
  const t = { id: ++tn, text, tone, undo };
  toasts = [...toasts, t].slice(-3);
  toastListeners.forEach((l) => l());
  window.setTimeout(() => {
    toasts = toasts.filter((x) => x.id !== t.id);
    toastListeners.forEach((l) => l());
  }, 4200);
}
export function useToasts() {
  return useSyncExternalStore(
    (l) => {
      toastListeners.add(l);
      return () => toastListeners.delete(l);
    },
    () => toasts,
    () => toasts,
  );
}
