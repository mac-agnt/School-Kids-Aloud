/* School Kids Aloud: one data model for the whole demo.
   Every record has a stable id. Families own guardians and children; an
   Application is the single record that carries a child from enquiry to
   enrolment, so nothing is typed twice. All people and figures are fictional. */

export type CentreId = "broombridge" | "pelletstown" | "castleknock" | "phoenix" | "luttrellstown";
export type ServiceId = "afterschool" | "hourclub" | "preschool" | "camp";
export type Day = "Mon" | "Tue" | "Wed" | "Thu" | "Fri";
export const DAYS: Day[] = ["Mon", "Tue", "Wed", "Thu", "Fri"];

export type Role = "executive" | "manager" | "admissions" | "practitioner" | "hr" | "finance" | "parent";

export interface Centre {
  id: CentreId;
  name: string;
  full: string;
  area: string;
  colour: string;
  services: ServiceId[];
  managerId: string;
  hours: string;
  schools: string[];
  room: string;
}

/** A bookable session. Afterschool and preschool are never added together. */
export interface Session {
  id: string;
  centreId: CentreId;
  service: ServiceId;
  label: string;
  intake: string;
  capacity: number;
  ratio: number; // configured example ratio, children per adult
}

export interface Guardian {
  id: string;
  familyId: string;
  first: string;
  last: string;
  relation: "Mother" | "Father" | "Guardian" | "Grandparent";
  email: string;
  phone: string;
  primary: boolean;
}

export interface Contact {
  name: string;
  relation: string;
  phone: string;
  verified: boolean;
}

export interface Child {
  id: string;
  familyId: string;
  first: string;
  last: string;
  dob: string;
  school: string;
  cls: string;
  centreId?: CentreId;
  status: "prospective" | "enrolled" | "starting" | "left";
  /* Restricted: medical, dietary, additional needs. Shown only to roles allowed. */
  medical: string;
  dietary: string;
  needs: string;
  medicalConfirmed: string; // date the family last confirmed medical info
  photoConsent: boolean;
  collectors: Contact[];
  emergency: Contact[];
}

export interface Family {
  id: string;
  name: string; // "Brennan"
  address: string;
  eircode: string;
  created: string;
  source: string;
  marketingConsent: boolean;
  suppressed: boolean;
  ncs: boolean; // National Childcare Scheme subsidy on file (finance restricted)
  tags: string[];
}

export type Stage = "new" | "contacted" | "waitlist" | "offered" | "accepted" | "registration" | "enrolled" | "declined" | "withdrawn";

/** The one record that runs from enquiry to first day. */
export interface Application {
  id: string;
  familyId: string;
  childId: string;
  guardianId: string;
  service: ServiceId;
  centreId: CentreId;
  altCentres: CentreId[];
  intake: string; // "January 2027" | "September 2027"
  start: string;
  days: Day[];
  source: "Website form" | "Email" | "Phone" | "Campaign" | "Manual" | "Jotform";
  campaignId?: string;
  stage: Stage;
  created: string;
  lastContact: string;
  assigneeId: string;
  sibling: boolean;
  notes: string;
  /** The submission exactly as it arrived, for provenance. */
  submission: { channel: string; received: string; ref: string; fields: [string, string][] };
}

export interface Offer {
  id: string;
  appId: string;
  sessionId: string;
  centreId: CentreId;
  days: Day[];
  status: "reserved" | "sent" | "accepted" | "declined" | "expired" | "released";
  created: string;
  expires: string;
  approvedBy?: string;
}

/** Where a registration field's value came from. */
export type FieldSource = "enquiry" | "family" | "parent" | "staff" | "missing";
export interface RegField {
  key: string;
  label: string;
  section: "guardian" | "child" | "contacts" | "attendance" | "health" | "consents" | "funding";
  value: string;
  source: FieldSource;
  restricted?: "medical" | "finance";
  required: boolean;
}

export interface Registration {
  id: string;
  appId: string;
  familyId: string;
  childId: string;
  status: "draft" | "sent" | "in_progress" | "submitted" | "approved";
  sent?: string;
  submitted?: string;
  approved?: string;
  approvedBy?: string;
  fields: RegField[];
  acks: Record<string, number>; // policyId -> version acknowledged
}

export const ONBOARD_STEPS = [
  ["accepted", "Place accepted"],
  ["submitted", "Registration submitted"],
  ["reviewed", "Registration reviewed"],
  ["allocated", "Centre allocation confirmed"],
  ["policies", "Policies acknowledged"],
  ["welcome", "Welcome communications prepared"],
  ["start", "Start date confirmed"],
  ["firstday", "First-day checklist completed"],
] as const;
export type OnboardStep = (typeof ONBOARD_STEPS)[number][0];

export interface Onboarding {
  appId: string;
  childId: string;
  centreId: CentreId;
  start: string;
  steps: Partial<Record<OnboardStep, { at: string; by: string }>>;
}

export interface Enrolment {
  id: string;
  childId: string;
  familyId: string;
  sessionId: string;
  centreId: CentreId;
  service: ServiceId;
  days: Day[];
  start: string;
  status: "active" | "starting" | "ended";
  weeklyFee: number;
}

export interface Attendance {
  childId: string;
  date: string;
  state: "expected" | "in" | "out" | "absent";
  inAt?: string;
  outAt?: string;
  collector?: string;
  by?: string;
  reason?: string;
}

export interface Employee {
  id: string;
  first: string;
  last: string;
  role: string;
  centreId: CentreId | "head";
  level: "QQI 5" | "QQI 6" | "Degree" | "Level 8";
  start: string;
  hours: number;
  garda: { status: "Vetted" | "Renewal due" | "In progress"; date: string };
  firstAid: string; // expiry
  childrenFirst: string; // completion date
  manualHandling: string;
  leaveLeft: number;
  phone: string;
  email: string;
  availability: Day[];
  homeArea: string;
}

export interface Shift {
  id: string;
  empId: string;
  centreId: CentreId;
  date: string;
  start: string; // "13:30"
  end: string;
  breakMins: number;
  status: "scheduled" | "absent" | "cover";
  coverFor?: string;
}

export interface Leave {
  id: string;
  empId: string;
  from: string;
  to: string;
  kind: "Annual leave" | "Sick leave" | "Training" | "Parental leave";
  status: "pending" | "approved" | "declined";
  note: string;
}

export interface Timesheet {
  empId: string;
  week: string;
  scheduled: number;
  recorded: number;
  status: "open" | "approved" | "exception";
  note?: string;
}

export interface CollectionGroup {
  id: string;
  school: string;
  centreId: CentreId;
  time: string;
  walk: string;
  staffIds: string[];
  childIds: string[];
}

export interface CollectionEvent {
  groupId: string;
  childId: string;
  date: string;
  state: "expected" | "absent_notified" | "collected" | "handed_over" | "exception";
  by?: string;
  at?: string;
  note?: string;
}

export interface Camp {
  id: string;
  season: "Summer" | "Easter" | "Halloween" | "Mid-term" | "Christmas";
  title: string;
  from: string;
  to: string;
  centreId: CentreId;
  capacity: number;
  price: number;
  theme: string;
}

export interface CampBooking {
  id: string;
  campId: string;
  familyId: string;
  childId: string;
  status: "confirmed" | "waitlist" | "pending";
  paid: boolean;
  created: string;
  details: Record<string, string>;
}

export interface Policy {
  id: string;
  title: string;
  audience: "families" | "staff" | "both";
  service: ServiceId | "all";
  version: number;
  updated: string;
  owner: string;
  history: { version: number; date: string; note: string }[];
}

export interface Ack {
  policyId: string;
  who: string; // familyId or empId
  version: number;
  at: string;
}

export interface Campaign {
  id: string;
  name: string;
  status: "draft" | "awaiting" | "scheduled" | "live" | "completed";
  channel: string;
  audience: string;
  audienceIds: string[];
  centreId?: CentreId;
  start: string;
  owner: string;
  brief: string;
}

export interface Template {
  id: string;
  name: string;
  kind: "service" | "marketing";
  stage: string;
  subject: string;
  body: string;
}

export interface Comm {
  id: string;
  familyId: string;
  channel: "Email" | "SMS" | "Phone" | "Portal";
  direction: "out" | "in";
  kind: "service" | "marketing";
  subject: string;
  body: string;
  at: string;
  status: "draft" | "scheduled" | "sent" | "delivered" | "opened" | "received";
  by: string;
  templateId?: string;
  campaignId?: string;
}

export interface FeeLine {
  id: string;
  familyId: string;
  date: string;
  kind: "Afterschool fees" | "Preschool fees" | "Camp" | "Late collection" | "Payment" | "NCS subsidy" | "ECCE" | "Credit";
  amount: number; // + charge, - payment or subsidy
  ref: string;
  centreId?: CentreId;
}

export interface Funding {
  id: string;
  familyId: string;
  childId: string;
  scheme: "NCS universal" | "NCS income-assessed" | "ECCE";
  ref: string;
  weekly: number;
  hours: number;
  status: "active" | "awaiting CHICK" | "expiring" | "reconcile";
  expires: string;
}

export interface Incident {
  id: string;
  childId: string;
  centreId: CentreId;
  date: string;
  kind: "Accident" | "Incident" | "Medication";
  summary: string;
  recordedBy: string;
  parentInformed: boolean;
  status: "open" | "closed";
}

export interface Task {
  id: string;
  title: string;
  centreId?: CentreId | "head";
  ref?: string; // record id
  assignee: string;
  due: string;
  source: string;
  done: boolean;
}

export interface Duplicate {
  id: string;
  a: string; // familyId
  b: string;
  reason: string;
  status: "open" | "merged" | "dismissed";
  resolvedBy?: string;
}

export interface Automation {
  id: string;
  name: string;
  trigger: string;
  conditions: string[];
  steps: { kind: "action" | "approval" | "condition"; text: string }[];
  enabled: boolean;
  runs: { at: string; result: string; ok: boolean; ref?: string }[];
  agentId: string;
}

export interface Integration {
  id: string;
  name: string;
  kind: string;
  status: "Simulated" | "Proposed" | "Needs discovery";
  direction: "Into Pulse" | "Out of Pulse" | "Both ways";
  truth: string;
  lastSync: string;
  mapping: [string, string][];
  note: string;
  queue: { id: string; text: string; state: "review" | "resolved" }[];
}

export interface SkaAgent {
  id: string;
  name: string;
  tint: string;
  shape: string;
  role: string;
  duties: string[];
  scope: string[];
  never: string[];
  records: string[];
  instructions: string;
  paused: boolean;
}

export interface LogEvent {
  id: string;
  at: string; // ISO datetime
  who: string; // person or agent name
  kind: "team" | "agent" | "system" | "exception" | "parent";
  text: string;
  ref?: string;
  centreId?: CentreId;
}

export interface Proposal {
  id: string;
  agentId: string;
  title: string;
  detail: string;
  kind: "offer" | "cover" | "campaign" | "registration" | "comms" | "leave" | "merge" | "policy";
  ref?: string;
  status: "pending" | "approved" | "declined";
  created: string;
}
