/* Deterministic demo seed for School Kids Aloud.
   Centre names are real; every person, child, booking and figure is fictional.
   The same seed always produces the same records, so totals reconcile and the
   sales team sees the same demo every time they reset it. */
import type {
  Ack, Application, Attendance, Automation, Camp, CampBooking, Centre, CentreId, Child, CollectionEvent, CollectionGroup,
  Comm, Day, Duplicate, Employee, Enrolment, Family, FeeLine, Funding, Guardian, Incident, Integration, Leave, LogEvent,
  Offer, Onboarding, Policy, Proposal, RegField, Registration, Session, Shift, SkaAgent, Task, Template, Timesheet, Campaign,
} from "./types";
import { DAYS } from "./types";

export const DEMO_DATE = "2026-12-15"; // Tuesday
export const DEMO_TIME = "14:25";
export const BRAND = {
  blue: "#1d0ba6",
  turquoise: "#24c3cf",
  orange: "#f58a2e",
  yellow: "#ffcf2e",
  pink: "#ea7cc4",
  green: "#10c18c",
};

/* ── dates ─────────────────────────────────────────────────────────────── */
export function addDays(iso: string, n: number): string {
  const d = new Date(iso + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
export function dayOf(iso: string): Day | "Sat" | "Sun" {
  return (["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const)[new Date(iso + "T12:00:00Z").getUTCDay()];
}
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export function fmtDate(iso: string, withDay = false): string {
  if (!iso) return "";
  const d = new Date(iso.slice(0, 10) + "T12:00:00Z");
  const s = d.getUTCDate() + " " + MONTHS[d.getUTCMonth()] + (d.getUTCFullYear() !== 2026 ? " " + d.getUTCFullYear() : "");
  return withDay ? dayOf(iso.slice(0, 10)) + " " + s : s;
}
export function daysBetween(a: string, b: string): number {
  return Math.round((new Date(b.slice(0, 10) + "T12:00:00Z").getTime() - new Date(a.slice(0, 10) + "T12:00:00Z").getTime()) / 86400000);
}

/* ── seeded random ─────────────────────────────────────────────────────── */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const R = rng(20261215);
const pick = <T,>(list: readonly T[]): T => list[Math.floor(R() * list.length)];
const between = (lo: number, hi: number) => lo + Math.floor(R() * (hi - lo + 1));
const pad = (n: number, w = 3) => String(n).padStart(w, "0");

/* ── centres and sessions ──────────────────────────────────────────────── */
export const CENTRES: Centre[] = [
  { id: "broombridge", name: "Broombridge", full: "Broombridge Educate Together National School", area: "Cabra, Dublin 7", colour: BRAND.turquoise,
    services: ["afterschool", "camp"], managerId: "e-05", hours: "Term time 13:30 to 18:00, camps 08:00 to 18:00", schools: ["Broombridge ETNS"], room: "School hall and two classrooms" },
  { id: "pelletstown", name: "Pelletstown", full: "Pelletstown Educate Together National School", area: "Pelletstown, Dublin 15", colour: BRAND.orange,
    services: ["afterschool", "hourclub", "camp"], managerId: "e-09", hours: "Term time 13:30 to 18:00, camps 08:00 to 18:00", schools: ["Pelletstown ETNS"], room: "Three rooms and the yard" },
  { id: "castleknock", name: "Castleknock", full: "Castleknock Parish Centre", area: "Castleknock, Dublin 15", colour: BRAND.pink,
    services: ["afterschool", "camp"], managerId: "e-16", hours: "Term time 13:20 to 18:00, camps 08:00 to 18:00", schools: ["Castleknock NS", "St Brigid's NS", "Castleknock Educate Together NS"], room: "Main hall and meeting rooms" },
  { id: "phoenix", name: "Phoenix Park", full: "Phoenix Park Specialist School", area: "Dublin 15", colour: BRAND.green,
    services: ["afterschool", "camp"], managerId: "e-22", hours: "Term time 13:45 to 17:30", schools: ["Phoenix Park Specialist School"], room: "Sensory room and two classrooms" },
  { id: "luttrellstown", name: "Luttrellstown", full: "64 Luttrellstown Way, Carpenterstown", area: "Carpenterstown, Dublin 15", colour: BRAND.yellow,
    services: ["preschool", "afterschool", "camp"], managerId: "e-28", hours: "Preschool 09:00 to 12:00, afterschool 13:30 to 18:00", schools: ["St Patrick's NS"], room: "Preschool room and afterschool room" },
];
export const centreById = (id?: string) => CENTRES.find((c) => c.id === id);

/* The selected intake is January 2027. Afterschool and preschool are separate sessions. */
const JAN_CAP: Record<CentreId, number> = { broombridge: 48, pelletstown: 96, castleknock: 72, phoenix: 36, luttrellstown: 24 };
const JAN_CONFIRMED: Record<CentreId, number> = { broombridge: 42, pelletstown: 84, castleknock: 64, phoenix: 30, luttrellstown: 20 };
const SEP_CAP: Record<CentreId, number> = { broombridge: 14, pelletstown: 24, castleknock: 18, phoenix: 6, luttrellstown: 8 };
export const SESSIONS: Session[] = [
  ...CENTRES.map((c) => ({ id: "asc-jan27-" + c.id, centreId: c.id, service: "afterschool" as const, label: "Afterschool, January 2027", intake: "January 2027",
    capacity: JAN_CAP[c.id], ratio: c.id === "phoenix" ? 6 : 12 })),
  ...CENTRES.map((c) => ({ id: "asc-sep27-" + c.id, centreId: c.id, service: "afterschool" as const, label: "Afterschool, September 2027 new places", intake: "September 2027",
    capacity: SEP_CAP[c.id], ratio: c.id === "phoenix" ? 6 : 12 })),
  { id: "pre-jan27-luttrellstown", centreId: "luttrellstown", service: "preschool", label: "Preschool (ECCE) morning, 2026/27", intake: "January 2027", capacity: 22, ratio: 11 },
  { id: "pre-sep27-luttrellstown", centreId: "luttrellstown", service: "preschool", label: "Preschool (ECCE) morning, 2027/28", intake: "September 2027", capacity: 22, ratio: 11 },
];
export const sessionFor = (centre: CentreId, service: "afterschool" | "preschool" = "afterschool", intake = "January 2027") =>
  SESSIONS.find((s) => s.centreId === centre && s.service === service && s.intake === intake)!;

/* ── employees (35, all fictional) ─────────────────────────────────────── */
type E = [string, string, string, Employee["centreId"], Employee["level"], Day[], string];
const ALL: Day[] = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const EMP_ROWS: E[] = [
  ["Megan", "Doherty", "Admissions Coordinator", "head", "Degree", ALL, "Castleknock"],
  ["Sinéad", "Keogh", "HR and Payroll Lead", "head", "Level 8", ALL, "Clonsilla"],
  ["Paul", "Rafferty", "Finance Administrator", "head", "Degree", ALL, "Ashtown"],
  ["Laura", "Fitzpatrick", "Operations Manager", "head", "Level 8", ALL, "Blanchardstown"],
  ["Aoibhinn", "Walsh", "Centre Manager", "broombridge", "Level 8", ALL, "Cabra"],
  ["Tomás", "Byrne", "Childcare Practitioner", "broombridge", "QQI 6", ALL, "Phibsborough"],
  ["Priya", "Nair", "Childcare Practitioner", "broombridge", "QQI 5", ["Mon", "Tue", "Wed", "Thu"], "Cabra"],
  ["Conor", "Hegarty", "Room Leader", "broombridge", "QQI 6", ALL, "Glasnevin"],
  ["Róisín", "Kavanagh", "Centre Manager", "pelletstown", "Level 8", ALL, "Pelletstown"],
  ["Jamal", "Adeyemi", "Room Leader", "pelletstown", "QQI 6", ALL, "Ashtown"],
  ["Orlaith", "Martin", "Childcare Practitioner", "pelletstown", "QQI 5", ALL, "Navan Road"],
  ["Eoin", "Fahy", "Childcare Practitioner", "pelletstown", "QQI 5", ["Mon", "Tue", "Wed", "Thu"], "Cabra"],
  ["Leah", "Mulligan", "Childcare Practitioner", "pelletstown", "QQI 6", ALL, "Pelletstown"],
  ["Kasia", "Wiśniewska", "Childcare Practitioner", "pelletstown", "QQI 5", ALL, "Finglas"],
  ["Darragh", "Nolan", "Childcare Practitioner", "pelletstown", "QQI 5", ["Tue", "Wed", "Thu", "Fri"], "Ashtown"],
  ["Gráinne", "Moran", "Centre Manager", "castleknock", "Level 8", ALL, "Castleknock"],
  ["Ciarán", "Doyle", "Room Leader", "castleknock", "QQI 6", ALL, "Clonsilla"],
  ["Lucy", "Tierney", "Childcare Practitioner", "castleknock", "QQI 5", ["Mon", "Tue", "Wed", "Thu", "Fri"], "Castleknock"],
  ["Mateus", "Silva", "Childcare Practitioner", "castleknock", "QQI 5", ["Mon", "Tue", "Thu", "Fri"], "Blanchardstown"],
  ["Ailbhe", "Corcoran", "Childcare Practitioner", "castleknock", "QQI 6", ["Mon", "Wed", "Thu", "Fri"], "Castleknock"],
  ["Shane", "Breslin", "Childcare Practitioner", "castleknock", "QQI 5", ["Mon", "Tue", "Thu", "Fri"], "Carpenterstown"],
  ["Fiona", "Dunleavy", "Centre Manager", "phoenix", "Level 8", ALL, "Ashtown"],
  ["Rory", "Coughlan", "Special Needs Practitioner", "phoenix", "Degree", ALL, "Navan Road"],
  ["Amara", "Okonkwo", "Special Needs Practitioner", "phoenix", "Degree", ALL, "Blanchardstown"],
  ["Niall", "Geraghty", "Childcare Practitioner", "phoenix", "QQI 6", ALL, "Castleknock"],
  ["Holly", "Brady", "Childcare Practitioner", "phoenix", "QQI 6", ["Mon", "Tue", "Wed", "Thu"], "Ashtown"],
  ["Seán", "Lynch", "Childcare Practitioner", "phoenix", "QQI 5", ALL, "Cabra"],
  ["Deirdre", "Costello", "Centre Manager and Preschool Lead", "luttrellstown", "Level 8", ALL, "Carpenterstown"],
  ["Dara", "Quinn", "Preschool Practitioner", "luttrellstown", "QQI 6", ALL, "Clonsilla"],
  ["Emma", "Farrell", "Childcare Practitioner", "luttrellstown", "QQI 5", ALL, "Carpenterstown"],
  ["Yusuf", "Rahman", "Childcare Practitioner", "luttrellstown", "QQI 5", ["Mon", "Tue", "Wed", "Thu"], "Blanchardstown"],
  ["Caoimhe", "Burke", "Preschool Practitioner", "luttrellstown", "QQI 6", ALL, "Clonsilla"],
  ["Jess", "Okafor", "Relief Practitioner", "pelletstown", "QQI 6", ["Mon", "Wed", "Thu"], "Ashtown"],
  ["Zofia", "Nowak", "Relief Practitioner", "luttrellstown", "QQI 5", ["Tue", "Wed", "Fri"], "Blanchardstown"],
  ["Kevin", "Malone", "Relief Practitioner", "broombridge", "QQI 5", ["Mon", "Wed", "Fri"], "Phibsborough"],
];
export const EMPLOYEES: Employee[] = EMP_ROWS.map(([first, last, role, centreId, level, availability, homeArea], i) => {
  const id = "e-" + String(i + 1).padStart(2, "0");
  const startYear = 2012 + (i * 7) % 14;
  // A handful of expiries land in the next 60 days so compliance has real work.
  const faExpiry = [16, 22, 33].includes(i + 1) ? addDays(DEMO_DATE, 18 + i) : addDays(DEMO_DATE, 120 + ((i * 37) % 500));
  const garda = i + 1 === 34 ? { status: "Renewal due" as const, date: "2021-12-28" }
    : i + 1 === 33 ? { status: "Vetted" as const, date: "2025-09-02" }
    : { status: "Vetted" as const, date: addDays("2023-01-10", (i * 53) % 900) };
  return {
    id, first, last, role, centreId, level, availability, homeArea,
    start: startYear + "-" + pad(1 + (i % 12), 2) + "-0" + (1 + (i % 9)),
    hours: centreId === "head" ? 37.5 : role.includes("Relief") ? 12 : role.includes("Manager") ? 32 : 22.5,
    garda,
    firstAid: faExpiry,
    childrenFirst: [12, 26].includes(i + 1) ? "2022-03-14" : addDays("2024-02-01", (i * 41) % 600),
    manualHandling: addDays("2024-06-01", (i * 29) % 500),
    leaveLeft: 4 + ((i * 3) % 17),
    phone: "08" + (5 + (i % 3)) + " " + pad(100 + ((i * 97) % 899)) + " " + pad(1000 + ((i * 211) % 8999), 4),
    email: first.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "") + "@schoolkidsaloud.example",
  };
});
export const empById = (id?: string) => EMPLOYEES.find((e) => e.id === id);
export const empName = (id?: string) => {
  const e = empById(id);
  return e ? e.first + " " + e.last : id === "jade" ? "Jade Singh" : id || "";
};

/* ── people names ──────────────────────────────────────────────────────── */
const GIRLS = ["Aoife", "Saoirse", "Éabha", "Ava", "Grace", "Freya", "Fiadh", "Isla", "Lily", "Mia", "Sophie", "Zoe", "Nora", "Ellie", "Róisín", "Amelia", "Lucia", "Maja", "Aisha", "Hana", "Ivy", "Sadhbh", "Lena", "Olivia", "Ruby", "Molly", "Clara", "Alannah", "Niamh", "Daisy", "Willow", "Aria", "Esme", "Maeve", "Ada", "Juno", "Amira", "Zara", "Holly", "Bella"];
const BOYS = ["Oisín", "Cillian", "Fionn", "Darragh", "Tadhg", "Jack", "James", "Noah", "Rían", "Luca", "Ben", "Adam", "Charlie", "Seán", "Leo", "Max", "Oliver", "Harry", "Daniel", "Ronan", "Cian", "Patrick", "Teo", "Mateo", "Arjun", "Ayaan", "Filip", "Senan", "Odhrán", "Finn", "Shay", "Tom", "Alex", "Dylan", "Euan", "Ruairí", "Sam", "Jamie", "Theo", "Kai"];
const ADULT_F = ["Aisling", "Gemma", "Sarah", "Nicola", "Michelle", "Lorraine", "Deborah", "Ciara", "Joanne", "Rachel", "Fiona", "Orla", "Katie", "Anita", "Sandra", "Elaine", "Yvonne", "Marta", "Priyanka", "Funmi", "Lisa", "Edel", "Suzanne", "Trish", "Grainne", "Agnieszka", "Bríd", "Louise", "Natalia", "Shauna"];
const ADULT_M = ["Declan", "Kevin", "Brian", "Mark", "Gary", "Stephen", "Alan", "Colm", "Barry", "Fergal", "David", "Eamon", "Ravi", "Tunde", "Piotr", "Lorcan", "Niall", "Ross", "Garret", "Enda", "Aidan", "Owen", "Michael", "Karl", "Dermot", "Rafael", "Gavin", "Pádraig", "Jason", "Ultan"];
const SURNAMES = ["Murphy", "Kelly", "O'Sullivan", "Walsh", "Smith", "O'Brien", "Byrne", "Ryan", "O'Connor", "O'Neill", "Reilly", "Doyle", "McCarthy", "Gallagher", "Doherty", "Kennedy", "Lynch", "Murray", "Quinn", "Moore", "McLoughlin", "Carroll", "Connolly", "Daly", "Connell", "Wilson", "Dunne", "Griffin", "Clarke", "Kavanagh", "Farrell", "Brady", "Whelan", "Healy", "Hayes", "Maguire", "Power", "Kinsella", "Nolan", "Fox", "Hughes", "Keane", "Duffy", "Horgan", "Molloy", "Tobin", "Mooney", "Sheridan", "Mahon", "Costigan", "Phelan", "Kowalski", "Nowicki", "Ferreira", "Okeke", "Patel", "Sharma", "Ionescu", "Garcia", "Rossi", "Ahmed", "Chen", "Delaney", "Behan", "Corrigan", "Fennelly", "Lawlor", "McGrath", "Tracey", "Bolger"];
const STREETS = ["Ashfield Grove", "Rathmore Avenue", "Fernleigh Close", "Riverwood Drive", "Beechpark Lane", "Hazelbury Green", "Oakwood Rise", "Willow Court", "Millbrook Road", "Hawthorn Way", "Orchard View", "Elmgrove Park", "Linden Square", "Larchfield Crescent", "Birchwood Walk", "Ashtown Gate Mews"];
const AREA_OF: Record<CentreId, string[]> = {
  broombridge: ["Cabra, Dublin 7", "Phibsborough, Dublin 7", "Glasnevin, Dublin 11"],
  pelletstown: ["Pelletstown, Dublin 15", "Ashtown, Dublin 15", "Navan Road, Dublin 7"],
  castleknock: ["Castleknock, Dublin 15", "Laurel Lodge, Dublin 15", "Blanchardstown, Dublin 15"],
  phoenix: ["Ashtown, Dublin 15", "Castleknock, Dublin 15", "Cabra, Dublin 7"],
  luttrellstown: ["Carpenterstown, Dublin 15", "Clonsilla, Dublin 15", "Castleknock, Dublin 15"],
};
const CLASSES = ["Junior infants", "Senior infants", "1st class", "2nd class", "3rd class", "4th class", "5th class", "6th class"];
const phone = () => "08" + pick(["3", "5", "6", "7"]) + " " + pad(between(100, 999)) + " " + pad(between(1000, 9999), 4);
const mail = (f: string, l: string) => (f + "." + l).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z.]/g, "") + "@example.com";
const eircode = (area: string) => (area.includes("Dublin 7") ? "D07 " : area.includes("Dublin 11") ? "D11 " : "D15 ") + pick(["A", "C", "E", "F", "H", "K", "N", "P", "R", "T", "V", "X", "Y"]) + between(1, 9) + pick(["F", "K", "P", "W", "X", "Y"]) + between(1, 9);
const schoolFor = (c: CentreId) => pick(CENTRES.find((x) => x.id === c)!.schools);

const MEDICAL = ["", "", "", "", "", "", "Mild asthma. Blue inhaler in school bag.", "", "Eczema. Emollient cream supplied by family.", "", "", "Peanut and tree nut allergy. Two adrenaline auto-injectors on site.", "", "", ""];
const DIET = ["", "", "", "", "Vegetarian", "", "", "No dairy", "", "", "Coeliac: gluten-free meals", "", "Halal", "", ""];

/* ── families, children, enrolments ────────────────────────────────────── */
export const FAMILIES: Family[] = [];
export const GUARDIANS: Guardian[] = [];
export const CHILDREN: Child[] = [];
export const ENROLMENTS: Enrolment[] = [];

let famN = 100, childN = 1000, enrN = 2000;
const DAY_RATE = { afterschool: 26, hourclub: 9, preschool: 18, camp: 0 } as const;

function makeFamily(surname: string, centre: CentreId, opts: Partial<Family> = {}, created = "2023-05-10"): Family {
  const area = pick(AREA_OF[centre]);
  const f: Family = {
    id: "FAM-" + ++famN, name: surname, address: between(2, 88) + " " + pick(STREETS) + ", " + area, eircode: eircode(area),
    created, source: pick(["Website form", "Website form", "Website form", "Referral", "Phone", "Email"]),
    marketingConsent: R() > 0.28, suppressed: false, ncs: R() > 0.55, tags: [], ...opts,
  };
  FAMILIES.push(f);
  const mf = R() > 0.12;
  const g1: Guardian = { id: "G-" + famN + "a", familyId: f.id, first: pick(ADULT_F), last: surname, relation: "Mother", email: "", phone: phone(), primary: true };
  g1.email = mail(g1.first, surname);
  GUARDIANS.push(g1);
  if (mf) {
    const g2: Guardian = { id: "G-" + famN + "b", familyId: f.id, first: pick(ADULT_M), last: surname, relation: "Father", email: "", phone: phone(), primary: false };
    g2.email = mail(g2.first, surname);
    GUARDIANS.push(g2);
  }
  return f;
}

function makeChild(f: Family, centre: CentreId | undefined, clsIdx: number, status: Child["status"], service: "afterschool" | "preschool" = "afterschool"): Child {
  const girl = R() > 0.5;
  const first = girl ? pick(GIRLS) : pick(BOYS);
  const yr = service === "preschool" ? 2022 + (R() > 0.6 ? 1 : 0) : 2021 - clsIdx;
  const dob = yr + "-" + pad(between(1, 12), 2) + "-" + pad(between(1, 28), 2);
  const gs = GUARDIANS.filter((g) => g.familyId === f.id);
  const c: Child = {
    id: "CH-" + ++childN, familyId: f.id, first, last: f.name, dob,
    school: service === "preschool" ? "Preschool (not yet at school)" : centre ? schoolFor(centre) : "Pelletstown ETNS",
    cls: service === "preschool" ? "Preschool" : CLASSES[clsIdx], centreId: centre, status,
    medical: pick(MEDICAL), dietary: pick(DIET), needs: centre === "phoenix" ? "Individual support plan on file" : "",
    medicalConfirmed: addDays(DEMO_DATE, -between(20, 420)), photoConsent: R() > 0.2,
    collectors: gs.map((g) => ({ name: g.first + " " + g.last, relation: g.relation as string, phone: g.phone, verified: true }))
      .concat(R() > 0.45 ? [{ name: pick(ADULT_F) + " " + pick(SURNAMES), relation: pick(["Grandparent", "Childminder", "Aunt", "Neighbour"]), phone: phone(), verified: R() > 0.15 }] : []),
    emergency: [{ name: pick(ADULT_M) + " " + pick(SURNAMES), relation: pick(["Grandparent", "Uncle", "Family friend"]), phone: phone(), verified: true }],
  };
  CHILDREN.push(c);
  return c;
}

function pattern(): Day[] {
  const n = pick([3, 4, 4, 5, 5, 5]);
  const d = DAYS.slice();
  while (d.length > n) d.splice(Math.floor(R() * d.length), 1);
  return d;
}

function enrol(c: Child, centre: CentreId, service: "afterschool" | "preschool", days: Day[], status: Enrolment["status"] = "active", start = "2025-09-01"): Enrolment {
  const s = sessionFor(centre, service);
  const e: Enrolment = { id: "ENR-" + ++enrN, childId: c.id, familyId: c.familyId, sessionId: s.id, centreId: centre, service, days, start, status,
    weeklyFee: days.length * DAY_RATE[service] };
  ENROLMENTS.push(e);
  return e;
}

/* The Brennan family: the worked example (fictional). */
export const BRENNAN = makeFamily("Brennan", "castleknock", { marketingConsent: true, ncs: true, source: "Website form", tags: ["Example family"] }, "2024-02-19");
BRENNAN.address = "14 Hawthorn Way, Castleknock, Dublin 15";
GUARDIANS.filter((g) => g.familyId === BRENNAN.id).forEach((g, i) => {
  g.first = i === 0 ? "Aoife" : "Declan";
  g.email = mail(g.first, "Brennan");
  g.phone = i === 0 ? "087 412 6630" : "086 905 2217";
});
if (GUARDIANS.filter((g) => g.familyId === BRENNAN.id).length < 2)
  GUARDIANS.push({ id: "G-" + BRENNAN.id.slice(4) + "b", familyId: BRENNAN.id, first: "Declan", last: "Brennan", relation: "Father", email: mail("Declan", "Brennan"), phone: "086 905 2217", primary: false });
const cillian = makeChild(BRENNAN, "castleknock", 3, "enrolled");
Object.assign(cillian, { first: "Cillian", dob: "2018-07-22", school: "Castleknock Educate Together NS", cls: "2nd class", medical: "Mild asthma. Blue inhaler in school bag.", dietary: "", medicalConfirmed: "2025-08-25", photoConsent: true });
const ruby = makeChild(BRENNAN, "luttrellstown", 0, "enrolled", "preschool");
Object.assign(ruby, { first: "Ruby", dob: "2022-10-03", medical: "", dietary: "No dairy", medicalConfirmed: "2025-08-25", photoConsent: true });
[cillian, ruby].forEach((c) => (c.collectors = [
  { name: "Aoife Brennan", relation: "Mother", phone: "087 412 6630", verified: true },
  { name: "Declan Brennan", relation: "Father", phone: "086 905 2217", verified: true },
  { name: "Marian Brennan", relation: "Grandparent", phone: "01 820 4471", verified: true },
]));
enrol(cillian, "castleknock", "afterschool", ["Mon", "Tue", "Wed", "Thu"], "active", "2024-09-02");
enrol(ruby, "luttrellstown", "preschool", ["Mon", "Tue", "Wed", "Thu", "Fri"], "active", "2025-09-01");

/* The rest of the enrolled children, filled centre by centre to the confirmed counts. */
const slots: { centre: CentreId; service: "afterschool" | "preschool" }[] = [];
(Object.keys(JAN_CONFIRMED) as CentreId[]).forEach((c) => {
  let n = JAN_CONFIRMED[c];
  if (c === "castleknock") n -= 1; // Cillian Brennan
  if (c === "castleknock") n -= 1; // Ella Whelan, starting in January (added below)
  for (let i = 0; i < n; i++) slots.push({ centre: c, service: "afterschool" });
});
for (let i = 0; i < 18; i++) slots.push({ centre: "luttrellstown", service: "preschool" }); // 19 with Ruby

const SIZES = [1, 2, 2, 3, 1, 2, 2, 1, 3, 2];
let si = 0;
for (let i = 0; i < slots.length; ) {
  const centre = slots[i].centre;
  let size = SIZES[si++ % SIZES.length];
  const f = makeFamily(pick(SURNAMES), centre, {}, addDays("2025-09-01", -between(30, 1200)));
  let sameRun = 0;
  while (size-- > 0 && i < slots.length && slots[i].centre === centre) {
    const s = slots[i++];
    const c = makeChild(f, centre, between(0, 7), "enrolled", s.service);
    enrol(c, centre, s.service, s.service === "preschool" ? DAYS.slice() : pattern(), "active", addDays("2025-09-01", -365 * between(0, 3)));
    sameRun++;
  }
  if (!sameRun) i++;
}

/* Story 3: a newly registered child, starting at Castleknock in January. */
export const WHELAN = makeFamily("Whelan", "castleknock", { source: "Website form", marketingConsent: true, ncs: true }, "2026-10-02");
const ella = makeChild(WHELAN, "castleknock", 1, "starting");
Object.assign(ella, { first: "Ella", dob: "2020-04-11", school: "St Brigid's NS", cls: "Senior infants", medical: "", dietary: "Vegetarian", medicalConfirmed: "2026-12-09" });
enrol(ella, "castleknock", "afterschool", ["Mon", "Wed", "Thu"], "starting", "2027-01-04");

/* Starters already in the counts: a few existing enrolments become January starters. */
const STARTER_IDS: string[] = [];
(["broombridge", "pelletstown", "pelletstown", "phoenix", "luttrellstown", "castleknock"] as CentreId[]).forEach((c, k) => {
  const e = ENROLMENTS.find((x) => x.centreId === c && x.status === "active" && x.service === "afterschool" && !STARTER_IDS.includes(x.id) && x.childId !== cillian.id && ENROLMENTS.filter((y) => y.familyId === x.familyId).length === 1);
  if (!e) return;
  e.status = "starting";
  e.start = k % 2 ? "2027-01-05" : "2027-01-04";
  STARTER_IDS.push(e.id);
  const ch = CHILDREN.find((x) => x.id === e.childId)!;
  ch.status = "starting";
  ch.cls = k % 3 ? "Junior infants" : "Senior infants";
  ch.dob = (k % 3 ? "2021-" : "2020-") + pad(3 + k, 2) + "-1" + k;
  FAMILIES.find((f) => f.id === e.familyId)!.created = addDays(DEMO_DATE, -between(35, 70));
});
STARTER_IDS.push(ENROLMENTS.find((e) => e.childId === ella.id)!.id);

/* Balance each day against the staff a centre has, then pin Castleknock's
   Wednesday at 42 children (Story 4). Starters and the Brennans are left alone. */
(() => {
  const poolOn = (c: CentreId, d: Day) => EMPLOYEES.filter((e) => e.centreId === c && !e.role.includes("Relief") && e.availability.includes(d)).length;
  CENTRES.forEach((c) => {
    const ratio = sessionFor(c.id).ratio;
    DAYS.forEach((d) => {
      const list = ENROLMENTS.filter((e) => e.centreId === c.id && e.service === "afterschool" && e.status === "active" && e.childId !== cillian.id);
      const cap = poolOn(c.id, d) * ratio - (c.id === "castleknock" ? 0 : 2);
      let count = list.filter((e) => e.days.includes(d)).length + (c.id === "castleknock" ? 1 : 0);
      for (const e of list) {
        if (count <= cap) break;
        if (e.days.includes(d) && e.days.length > 2) { e.days = e.days.filter((x) => x !== d); count--; }
      }
    });
  });
  const ck = ENROLMENTS.filter((e) => e.centreId === "castleknock" && e.service === "afterschool" && e.status === "active");
  const count = () => ck.filter((e) => e.days.includes("Wed")).length;
  for (const e of ck) {
    if (count() === 42) break;
    if (e.childId === cillian.id) continue;
    if (count() > 42 && e.days.includes("Wed") && e.days.length > 2) e.days = e.days.filter((d) => d !== "Wed");
    else if (count() < 42 && !e.days.includes("Wed")) e.days = DAYS.filter((d) => e.days.includes(d) || d === "Wed");
  }
  ENROLMENTS.forEach((e) => (e.weeklyFee = e.days.length * DAY_RATE[e.service]));
})();

/* Withdrawals: three enrolments end this term. */
export const WITHDRAWALS: { enrolmentId: string; ends: string; reason: string }[] = [];
(["pelletstown", "castleknock", "broombridge"] as CentreId[]).forEach((c, k) => {
  const e = ENROLMENTS.filter((x) => x.centreId === c && x.status === "active" && x.childId !== cillian.id)[5 + k];
  WITHDRAWALS.push({ enrolmentId: e.id, ends: k === 2 ? "2027-01-29" : "2026-12-18", reason: ["Moving to Meath", "Childminder arranged", "Reduced hours at work"][k] });
});

/* ── admissions pipeline ───────────────────────────────────────────────── */
export const APPLICATIONS: Application[] = [];
export const OFFERS: Offer[] = [];
export const REGISTRATIONS: Registration[] = [];
export const ONBOARDING: Onboarding[] = [];
let appN = 1040, offN = 300, regN = 500;

const SOURCES: Application["source"][] = ["Website form", "Website form", "Website form", "Website form", "Email", "Phone", "Campaign", "Campaign", "Manual"];
function submissionFor(a: Application, g: Guardian, c: Child): Application["submission"] {
  const ch = a.source === "Jotform" ? "Jotform preschool application" : a.source === "Website form" || a.source === "Campaign" ? "Website expression of interest" : a.source;
  const fields: [string, string][] = [
    ["Child's first name", c.first], ["Child's last name", c.last], ["Date of birth", c.dob.split("-").reverse().join("/")],
    ["Type of service", a.service === "preschool" ? "Preschool" : a.service === "hourclub" ? "Hour Club" : "Afterschool"],
    ["Name of centre", centreById(a.centreId)!.name], ["School", c.school], ["Class", c.cls],
    ["School year applying for", a.intake.includes("2027") && a.intake.startsWith("Sep") ? "2027-2028" : "2026-2027"],
    ["Siblings attending", a.sibling ? "Yes" : "No"], ["Additional needs", c.needs || "None given"],
    ["Your first name", g.first], ["Your last name", g.last], ["Your email", g.email], ["Your phone", g.phone],
    ["Days needed", a.days.join(", ")], ["Consent to contact", "Yes"],
  ];
  return { channel: ch, received: a.created + "T" + pad(between(7, 22), 2) + ":" + pad(between(0, 59), 2), ref: (a.source === "Jotform" ? "JF-" : "WEB-") + between(40000, 49999), fields };
}

function newApplication(centre: CentreId, stage: Application["stage"], opts: Partial<Application> & { sibling?: boolean; famId?: string; service?: Application["service"] } = {}): Application {
  let f: Family;
  if (opts.famId) f = FAMILIES.find((x) => x.id === opts.famId)!;
  else f = makeFamily(pick(SURNAMES), centre, { marketingConsent: R() > 0.35 }, addDays(DEMO_DATE, -between(2, 120)));
  const service = opts.service || "afterschool";
  const c = makeChild(f, undefined, service === "preschool" ? 0 : between(0, 2), "prospective", service === "preschool" ? "preschool" : "afterschool");
  c.school = service === "preschool" ? "Preschool (not yet at school)" : schoolFor(centre);
  const g = GUARDIANS.find((x) => x.familyId === f.id && x.primary)!;
  const created = opts.created || addDays(DEMO_DATE, -between(3, 150));
  const a: Application = {
    id: "ENQ-" + ++appN, familyId: f.id, childId: c.id, guardianId: g.id, service, centreId: centre,
    altCentres: centre === "castleknock" ? ["luttrellstown", "pelletstown"] : centre === "broombridge" ? ["pelletstown"] : centre === "luttrellstown" ? ["castleknock"] : centre === "pelletstown" ? ["broombridge", "castleknock"] : ["pelletstown"],
    intake: "January 2027", start: "2027-01-11", days: pattern(), source: service === "preschool" ? "Jotform" : pick(SOURCES), stage, created,
    lastContact: addDays(created, between(0, 6)), assigneeId: "e-01", sibling: !!opts.sibling, notes: "", submission: { channel: "", received: "", ref: "", fields: [] },
    ...opts,
  } as Application;
  if (a.source === "Campaign" && !a.campaignId) a.campaignId = pick(["CMP-01", "CMP-04"]);
  if (daysBetween(a.lastContact, DEMO_DATE) < 0) a.lastContact = a.created;
  a.submission = submissionFor(a, g, c);
  APPLICATIONS.push(a);
  return a;
}

/* Story 1: this morning's website enquiry. */
export const GALLAGHER_APP = (() => {
  const f = makeFamily("Gallagher", "pelletstown", { source: "Website form", marketingConsent: true, created: DEMO_DATE });
  const g = GUARDIANS.find((x) => x.familyId === f.id && x.primary)!;
  Object.assign(g, { first: "Niamh", email: "niamh.gallagher@example.com", phone: "087 233 9184" });
  const c = makeChild(f, undefined, 2, "prospective");
  Object.assign(c, { first: "Oisín", dob: "2018-11-30", school: "Pelletstown ETNS", cls: "1st class", medical: "", dietary: "", needs: "" });
  c.collectors = [{ name: "Niamh Gallagher", relation: "Mother", phone: "087 233 9184", verified: true }];
  c.emergency = [];
  return newApplication("pelletstown", "new", { famId: f.id, created: DEMO_DATE, lastContact: DEMO_DATE, source: "Campaign", campaignId: "CMP-01",
    days: ["Mon", "Tue", "Wed", "Thu"], start: "2027-01-11", notes: "Starting a new job in January. Would like Oisín to start the week of 11 January if possible." });
})();
// newApplication made a second child for Gallagher; keep the scripted one.
(() => {
  const a = GALLAGHER_APP;
  const kids = CHILDREN.filter((c) => c.familyId === a.familyId);
  const scripted = kids[0];
  CHILDREN.splice(CHILDREN.indexOf(kids[1]), 1);
  a.childId = scripted.id;
  a.submission = submissionFor(a, GUARDIANS.find((g) => g.id === a.guardianId)!, scripted);
  a.submission.received = DEMO_DATE + "T07:42";
})();

/* Waiting lists: 32 entries. Broombridge has six families for six places. */
const WAIT: [CentreId, number][] = [["broombridge", 6], ["pelletstown", 3], ["castleknock", 11], ["phoenix", 4], ["luttrellstown", 8]];
WAIT.forEach(([c, n]) => {
  for (let i = 0; i < n; i++) {
    const sibFam = i % 4 === 1 ? FAMILIES.find((f) => ENROLMENTS.some((e) => e.familyId === f.id && e.centreId === c) && !APPLICATIONS.some((a) => a.familyId === f.id) && f.id !== BRENNAN.id) : undefined;
    const pre = c === "luttrellstown" && i >= 5;
    newApplication(c, "waitlist", { famId: sibFam?.id, sibling: !!sibFam, service: pre ? "preschool" : "afterschool",
      intake: i % 3 === 2 && c !== "broombridge" ? "September 2027" : "January 2027", start: i % 3 === 2 && c !== "broombridge" ? "2027-09-01" : "2027-01-11",
      created: addDays(DEMO_DATE, -between(14, 300)) });
  }
});
// The family at the top of the Broombridge January list, ranked by the same rules the Waiting lists page uses.
const BB_WAIT = APPLICATIONS.filter((a) => a.centreId === "broombridge" && a.stage === "waitlist" && a.service === "afterschool" && a.intake === "January 2027")
  .sort((a, b) => (a.sibling === b.sibling ? a.created.localeCompare(b.created) : a.sibling ? -1 : 1));
export const HAYES_APP = BB_WAIT[0];
(() => {
  const f = FAMILIES.find((x) => x.id === HAYES_APP.familyId)!;
  const c = CHILDREN.find((x) => x.id === HAYES_APP.childId)!;
  const g = GUARDIANS.find((x) => x.id === HAYES_APP.guardianId)!;
  f.name = "Hayes";
  GUARDIANS.filter((x) => x.familyId === f.id).forEach((x) => { x.last = "Hayes"; x.email = mail(x.first, "Hayes"); });
  CHILDREN.filter((x) => x.familyId === f.id).forEach((x) => (x.last = "Hayes"));
  c.first = "Saoirse"; c.cls = "Senior infants"; c.dob = "2020-06-14"; c.school = "Broombridge ETNS";
  HAYES_APP.days = ["Mon", "Tue", "Wed", "Thu", "Fri"]; HAYES_APP.source = "Website form";
  HAYES_APP.submission = submissionFor(HAYES_APP, g, c);
})();

/* 16 new or contacted enquiries still being worked. */
for (let i = 0; i < 13; i++) {
  const c = (["castleknock", "pelletstown", "luttrellstown", "broombridge", "phoenix", "castleknock", "pelletstown"] as CentreId[])[i % 7];
  newApplication(c, i % 3 === 0 ? "new" : "contacted", { created: addDays(DEMO_DATE, -between(1, 12)), source: i % 4 === 0 ? "Campaign" : undefined, campaignId: i % 4 === 0 ? "CMP-01" : undefined });
}

/* Twelve registrations in progress, all for September 2027 places so January stays clean. */
for (let i = 0; i < 12; i++) {
  const pre = i < 4;
  const c: CentreId = pre ? "luttrellstown" : (["castleknock", "pelletstown", "broombridge", "luttrellstown", "pelletstown", "castleknock", "phoenix", "broombridge"] as CentreId[])[i - 4];
  const a = newApplication(c, "registration", { service: pre ? "preschool" : "afterschool", intake: "September 2027", start: "2027-09-01", created: addDays(DEMO_DATE, -between(20, 90)) });
  const off: Offer = { id: "OFF-" + ++offN, appId: a.id, sessionId: sessionFor(c, pre ? "preschool" : "afterschool", "September 2027").id, centreId: c, days: a.days,
    status: "accepted", created: addDays(a.created, 6), expires: addDays(a.created, 20), approvedBy: "e-01" };
  OFFERS.push(off);
}
/* Two September offers still waiting for an answer, one close to expiry. */
for (let i = 0; i < 3; i++) {
  const c: CentreId = (["luttrellstown", "castleknock", "pelletstown"] as CentreId[])[i];
  const a = newApplication(c, "offered", { service: i === 0 ? "preschool" : "afterschool", intake: "September 2027", start: "2027-09-01", created: addDays(DEMO_DATE, -between(20, 50)) });
  OFFERS.push({ id: "OFF-" + ++offN, appId: a.id, sessionId: sessionFor(c, i === 0 ? "preschool" : "afterschool", "September 2027").id, centreId: c, days: a.days,
    status: "sent", created: addDays(DEMO_DATE, -6 - i * 3), expires: addDays(DEMO_DATE, [2, 5, 9][i]), approvedBy: "e-01" });
}

/* Enrolled families who came through the pipeline keep their application as history. */
[BRENNAN, WHELAN].forEach((f) => {
  FAMILIES.filter((x) => x.id === f.id).forEach(() => {
    const kids = CHILDREN.filter((c) => c.familyId === f.id);
    kids.forEach((c, k) => {
      const enr = ENROLMENTS.find((e) => e.childId === c.id)!;
      const g = GUARDIANS.find((x) => x.familyId === f.id && x.primary)!;
      const a: Application = {
        id: "ENQ-" + (f === BRENNAN ? 412 + k : 1031), familyId: f.id, childId: c.id, guardianId: g.id, service: enr.service, centreId: enr.centreId, altCentres: [],
        intake: f === WHELAN ? "January 2027" : k ? "September 2025" : "September 2024", start: enr.start, days: enr.days,
        source: k && f === BRENNAN ? "Jotform" : "Website form", stage: "enrolled", created: f === WHELAN ? "2026-10-02" : k ? "2025-02-11" : "2024-02-19",
        lastContact: f === WHELAN ? "2026-12-11" : "2025-08-25", assigneeId: "e-01", sibling: !!k, notes: "", submission: { channel: "", received: "", ref: "", fields: [] },
      };
      a.submission = submissionFor(a, g, c);
      APPLICATIONS.push(a);
    });
  });
});
export const WHELAN_APP = APPLICATIONS.find((a) => a.familyId === WHELAN.id)!;

/* Registration fields: everything the enquiry already knows is reused. */
export function buildRegistrationFields(a: Application, fam: Family, g: Guardian, c: Child, filled = 0): RegField[] {
  const other = GUARDIANS.find((x) => x.familyId === fam.id && x.id !== g.id);
  // A family already on file (a sibling is enrolled) never retypes what the record holds.
  const known = !!fam.address && fam.created < a.created;
  const f = (key: string, label: string, section: RegField["section"], value: string, source: RegField["source"], required = true, restricted?: RegField["restricted"]): RegField =>
    ({ key, label, section, value, source: value ? source : "missing", required, restricted });
  const fields: RegField[] = [
    f("g1name", "Parent or guardian", "guardian", g.first + " " + g.last, "enquiry"),
    f("g1email", "Email", "guardian", g.email, "enquiry"),
    f("g1phone", "Mobile", "guardian", g.phone, "enquiry"),
    f("address", "Home address", "guardian", known || filled > 0 ? fam.address : "", known ? "family" : "parent"),
    f("eircode", "Eircode", "guardian", known || filled > 0 ? fam.eircode : "", known ? "family" : "parent"),
    f("g2name", "Second parent or guardian", "guardian", other && (known || filled > 1) ? other.first + " " + other.last : "", known ? "family" : "parent", false),
    f("cname", "Child's name", "child", c.first + " " + c.last, "enquiry"),
    f("cdob", "Date of birth", "child", c.dob, "enquiry"),
    f("cschool", "School and class", "child", c.school + ", " + c.cls, "enquiry"),
    f("ppsn", "Child's PPSN (for funding)", "funding", filled > 2 ? "•••••••" + between(10, 99) + "A" : "", "parent", false, "finance"),
    f("centre", "Centre", "attendance", centreById(a.centreId)!.name, "enquiry"),
    f("service", "Service", "attendance", a.service === "preschool" ? "Preschool (ECCE)" : a.service === "hourclub" ? "Hour Club" : "Afterschool", "enquiry"),
    f("days", "Days", "attendance", a.days.join(", "), "enquiry"),
    f("start", "Start date", "attendance", a.start, "enquiry"),
    f("emergency", "Emergency contact", "contacts", filled > 1 && c.emergency[0] ? c.emergency[0].name + ", " + c.emergency[0].phone : "", "parent"),
    f("collectors", "Authorised to collect", "contacts", filled > 1 ? c.collectors.map((x) => x.name).join(", ") : g.first + " " + g.last, filled > 1 ? "parent" : "enquiry"),
    f("medical", "Medical conditions", "health", filled > 2 ? c.medical || "None" : "", "parent", true, "medical"),
    f("dietary", "Dietary requirements", "health", filled > 2 ? c.dietary || "None" : "", "parent", true, "medical"),
    f("gp", "GP name and phone", "health", filled > 2 ? "Dr " + pick(SURNAMES) + ", 01 " + between(800, 899) + " " + between(1000, 9999) : "", "parent", true, "medical"),
    f("needs", "Additional needs", "health", c.needs || (filled > 2 ? "None" : ""), c.needs ? "enquiry" : "parent", false, "medical"),
    f("photos", "Photo consent", "consents", filled > 3 ? (c.photoConsent ? "Yes" : "No") : "", "parent"),
    f("sunscreen", "Sun cream and first aid consent", "consents", filled > 3 ? "Yes" : "", "parent"),
    f("outings", "Local outings consent", "consents", filled > 3 ? "Yes" : "", "parent"),
    f("ncs", "National Childcare Scheme", "funding", filled > 2 ? (fam.ncs ? "CHICK code supplied" : "Not claiming") : "", "parent", false, "finance"),
  ];
  return fields;
}

APPLICATIONS.filter((a) => a.stage === "registration").forEach((a, i) => {
  const fam = FAMILIES.find((f) => f.id === a.familyId)!;
  const g = GUARDIANS.find((x) => x.id === a.guardianId)!;
  const c = CHILDREN.find((x) => x.id === a.childId)!;
  const level = [0, 1, 2, 3, 4, 1, 2, 0, 3, 4, 2, 1][i];
  const status: Registration["status"] = level >= 4 ? "submitted" : level === 0 ? "sent" : "in_progress";
  REGISTRATIONS.push({ id: "REG-" + ++regN, appId: a.id, familyId: fam.id, childId: c.id, status, sent: addDays(a.created, 7), submitted: status === "submitted" ? addDays(DEMO_DATE, -2) : undefined,
    fields: buildRegistrationFields(a, fam, g, c, level), acks: level >= 4 ? { "POL-02": 4, "POL-03": 3, "POL-05": 2 } : level >= 3 ? { "POL-03": 3 } : {} });
  ONBOARDING.push({ appId: a.id, childId: c.id, centreId: a.centreId, start: a.start,
    steps: { accepted: { at: addDays(a.created, 8), by: GUARDIANS.find((x) => x.id === a.guardianId)!.first + " " + c.last }, ...(status === "submitted" ? { submitted: { at: addDays(DEMO_DATE, -2), by: "Parent" } } : {}) } });
});

/* Ella Whelan: registered and approved, onboarding half way. */
(() => {
  const a = WHELAN_APP;
  const g = GUARDIANS.find((x) => x.id === a.guardianId)!;
  const c = CHILDREN.find((x) => x.id === a.childId)!;
  c.emergency = [{ name: "Brendan Whelan", relation: "Grandparent", phone: "01 821 3390", verified: true }];
  REGISTRATIONS.push({ id: "REG-" + ++regN, appId: a.id, familyId: WHELAN.id, childId: c.id, status: "approved", sent: "2026-11-24", submitted: "2026-12-09", approved: "2026-12-11", approvedBy: "e-01",
    fields: buildRegistrationFields(a, WHELAN, g, c, 5), acks: { "POL-02": 4, "POL-03": 3 } });
  OFFERS.push({ id: "OFF-" + ++offN, appId: a.id, sessionId: sessionFor("castleknock").id, centreId: "castleknock", days: a.days, status: "accepted", created: "2026-11-18", expires: "2026-11-25", approvedBy: "e-01" });
  ONBOARDING.push({ appId: a.id, childId: c.id, centreId: "castleknock", start: "2027-01-04", steps: {
    accepted: { at: "2026-11-20", by: g.first + " Whelan" }, submitted: { at: "2026-12-09", by: g.first + " Whelan" },
    reviewed: { at: "2026-12-11", by: "Megan Doherty" }, allocated: { at: "2026-12-11", by: "Gráinne Moran" } } });
})();

/* ── duplicates ────────────────────────────────────────────────────────── */
export const DUPLICATES: Duplicate[] = [];
(() => {
  // A Jotform preschool application from a family already enrolled, with a new phone and a typo in the surname.
  const existing = FAMILIES.find((f) => f.id !== BRENNAN.id && ENROLMENTS.some((e) => e.familyId === f.id && e.centreId === "luttrellstown"))!;
  const g0 = GUARDIANS.find((g) => g.familyId === existing.id && g.primary)!;
  const a = newApplication("luttrellstown", "new", { service: "preschool", source: "Jotform", created: addDays(DEMO_DATE, -1), intake: "September 2027", start: "2027-09-01" });
  const dupFam = FAMILIES.find((f) => f.id === a.familyId)!;
  const typo = (n: string) => {
    if (/^O'/.test(n)) return n.replace(/^O'/, "O ");
    if (/(.)\1/.test(n)) return n.replace(/(.)\1/, "$1");
    const t = n.length < 5 ? n + "e" : n.slice(0, 2) + n[3] + n[2] + n.slice(4);
    return t === n ? n + "e" : t;
  };
  dupFam.name = typo(existing.name);
  const g1 = GUARDIANS.find((g) => g.familyId === dupFam.id && g.primary)!;
  Object.assign(g1, { first: g0.first, last: dupFam.name, email: g0.email, phone: phone() });
  GUARDIANS.filter((g) => g.familyId === dupFam.id && !g.primary).forEach((g) => GUARDIANS.splice(GUARDIANS.indexOf(g), 1));
  CHILDREN.filter((c) => c.familyId === dupFam.id).forEach((c) => (c.last = dupFam.name));
  dupFam.address = existing.address.replace(/^\d+/, (n) => String(Number(n) + 1));
  a.submission = submissionFor(a, g1, CHILDREN.find((c) => c.id === a.childId)!);
  DUPLICATES.push({ id: "DUP-01", a: existing.id, b: dupFam.id, reason: "Same email address on a new Jotform application; surname, phone and house number differ.", status: "open" });

  // A phone enquiry whose phone matches a waiting-list family.
  const wl = APPLICATIONS.find((x) => x.stage === "waitlist" && x.centreId === "castleknock" && !x.sibling)!;
  const gw = GUARDIANS.find((g) => g.id === wl.guardianId)!;
  const b = newApplication("castleknock", "contacted", { source: "Phone", created: addDays(DEMO_DATE, -3) });
  const fb = FAMILIES.find((f) => f.id === b.familyId)!;
  const gb = GUARDIANS.find((g) => g.familyId === fb.id && g.primary)!;
  fb.name = typo(gw.last);
  Object.assign(gb, { phone: gw.phone, first: gw.first, last: fb.name, email: mail(gw.first, gw.last).replace("@", "87@") });
  GUARDIANS.filter((g) => g.familyId === fb.id && !g.primary).forEach((g) => (g.last = fb.name));
  CHILDREN.filter((c) => c.familyId === fb.id).forEach((c) => (c.last = fb.name));
  b.submission = submissionFor(b, gb, CHILDREN.find((c) => c.id === b.childId)!);
  DUPLICATES.push({ id: "DUP-02", a: wl.familyId, b: fb.id, reason: "Same mobile number and first name. Different email and surname spelling.", status: "open" });
})();

/* ── policies and acknowledgements ─────────────────────────────────────── */
export const POLICIES: Policy[] = [
  { id: "POL-01", title: "Child Safeguarding Statement", audience: "both", service: "all", version: 6, updated: "2026-09-01", owner: "e-04", history: [{ version: 6, date: "2026-09-01", note: "Annual review, designated liaison person updated" }, { version: 5, date: "2025-09-01", note: "Annual review" }] },
  { id: "POL-02", title: "Collection and Late Collection Policy", audience: "families", service: "afterschool", version: 4, updated: "2026-12-01", owner: "e-04", history: [{ version: 4, date: "2026-12-01", note: "Password for third-party collection added" }, { version: 3, date: "2025-08-20", note: "Late fee wording" }] },
  { id: "POL-03", title: "Fees and Payment Terms 2026/27", audience: "families", service: "all", version: 3, updated: "2026-08-15", owner: "e-03", history: [{ version: 3, date: "2026-08-15", note: "New academic year" }] },
  { id: "POL-04", title: "Administration of Medication", audience: "both", service: "all", version: 2, updated: "2025-11-03", owner: "e-04", history: [{ version: 2, date: "2025-11-03", note: "Consent form attached" }] },
  { id: "POL-05", title: "Accident and Incident Reporting", audience: "both", service: "all", version: 2, updated: "2026-03-10", owner: "e-04", history: [{ version: 2, date: "2026-03-10", note: "Parent notification timing" }] },
  { id: "POL-06", title: "Privacy Notice for Families", audience: "families", service: "all", version: 3, updated: "2026-05-25", owner: "e-02", history: [{ version: 3, date: "2026-05-25", note: "Retention periods listed" }] },
  { id: "POL-07", title: "Behaviour Support Policy", audience: "both", service: "all", version: 2, updated: "2025-09-01", owner: "e-04", history: [{ version: 2, date: "2025-09-01", note: "Review" }] },
  { id: "POL-08", title: "ECCE Preschool Policy Pack", audience: "families", service: "preschool", version: 3, updated: "2026-08-25", owner: "e-28", history: [{ version: 3, date: "2026-08-25", note: "2026/27 programme year" }] },
  { id: "POL-09", title: "Staff Code of Conduct", audience: "staff", service: "all", version: 4, updated: "2026-01-12", owner: "e-02", history: [{ version: 4, date: "2026-01-12", note: "Phone use on the floor" }] },
  { id: "POL-10", title: "Fire Safety and Evacuation", audience: "staff", service: "all", version: 3, updated: "2026-10-05", owner: "e-04", history: [{ version: 3, date: "2026-10-05", note: "New assembly point at Castleknock" }] },
  { id: "POL-11", title: "Healthy Eating Policy", audience: "families", service: "all", version: 1, updated: "2024-09-01", owner: "e-04", history: [{ version: 1, date: "2024-09-01", note: "First version" }] },
  { id: "POL-12", title: "Outings and Transport", audience: "families", service: "camp", version: 2, updated: "2026-05-01", owner: "e-04", history: [{ version: 2, date: "2026-05-01", note: "Summer camp trips" }] },
];
export const ACKS: Ack[] = [];
// The collection policy changed on 1 December: exactly 23 current families have not acknowledged v4 yet.
const POL02_GAPS = (() => {
  const current = FAMILIES.filter((f) => f.id !== WHELAN.id && ENROLMENTS.some((e) => e.familyId === f.id && e.service === "afterschool" && (e.status === "active" || e.status === "starting")));
  const picked = current.filter((_, i) => i % 6 === 1);
  for (let i = 0; picked.length < 23 && i < current.length; i++) if (!picked.includes(current[i])) picked.push(current[i]);
  return new Set(picked.slice(0, 23).map((f) => f.id));
})();
FAMILIES.forEach((f) => {
  if (!ENROLMENTS.some((e) => e.familyId === f.id)) return;
  POLICIES.filter((p) => p.audience !== "staff" && p.service !== "camp").forEach((p) => {
    if (p.service === "preschool" && !ENROLMENTS.some((e) => e.familyId === f.id && e.service === "preschool")) return;
    const v = p.id === "POL-02" && POL02_GAPS.has(f.id) ? 3 : p.version;
    ACKS.push({ policyId: p.id, who: f.id, version: v, at: addDays(p.updated, between(1, 20)) });
  });
});
EMPLOYEES.forEach((e, i) => POLICIES.filter((p) => p.audience !== "families").forEach((p) => {
  if (p.id === "POL-10" && i % 5 === 3) return; // five staff still to read the new fire plan
  ACKS.push({ policyId: p.id, who: e.id, version: p.version, at: addDays(p.updated, between(1, 14)) });
}));

/* ── today's attendance (Tue 15 Dec, 14:25) ────────────────────────────── */
export const ATTENDANCE: Attendance[] = [];
const isInfant = (cls: string) => cls === "Junior infants" || cls === "Senior infants";
ENROLMENTS.filter((e) => e.status === "active" && e.days.includes("Tue")).forEach((e, i) => {
  const c = CHILDREN.find((x) => x.id === e.childId)!;
  if (e.service === "preschool") {
    ATTENDANCE.push({ childId: c.id, date: DEMO_DATE, state: i % 9 === 4 ? "absent" : "out", inAt: "09:0" + (i % 6), outAt: "12:0" + (i % 5), collector: c.collectors[0]?.name, by: "e-29", reason: i % 9 === 4 ? "Parent called: temperature" : undefined });
    return;
  }
  const absent = i % 17 === 5;
  const early = isInfant(c.cls);
  ATTENDANCE.push({ childId: c.id, date: DEMO_DATE, state: absent ? "absent" : early ? "in" : "expected", inAt: !absent && early ? "13:" + (32 + (i % 20)) : undefined,
    by: !absent && early ? CENTRES.find((x) => x.id === e.centreId)!.managerId : undefined, reason: absent ? pick(["Parent texted: sick", "Dentist appointment", "Grandparent collecting from school"]) : undefined });
});
// Yesterday: one check-out was never recorded. A record gap, not a safety event.
export const YESTERDAY_GAP = (() => {
  const e = ENROLMENTS.find((x) => x.centreId === "pelletstown" && x.days.includes("Mon") && x.status === "active")!;
  return { childId: e.childId, date: addDays(DEMO_DATE, -1), centreId: "pelletstown" as CentreId };
})();

/* ── school collections ────────────────────────────────────────────────── */
export const COLLECTION_GROUPS: CollectionGroup[] = [];
export const COLLECTIONS: CollectionEvent[] = [];
(() => {
  let n = 0;
  const staffAt = (c: CentreId) => EMPLOYEES.filter((e) => e.centreId === c && !e.role.includes("Relief"));
  CENTRES.forEach((centre) => {
    centre.schools.forEach((school) => {
      [["13:30", true], ["14:30", false]].forEach(([time, infants]) => {
        const kids = ENROLMENTS.filter((e) => e.centreId === centre.id && e.service === "afterschool" && e.status === "active" && e.days.includes("Tue"))
          .map((e) => CHILDREN.find((c) => c.id === e.childId)!)
          .filter((c) => c.school === school && isInfant(c.cls) === infants);
        if (!kids.length) return;
        const st = staffAt(centre.id);
        const onSite = school.includes(centre.name) || centre.id === "phoenix";
        const g: CollectionGroup = { id: "COL-" + pad(++n, 2), school, centreId: centre.id, time: centre.id === "castleknock" ? (infants ? "13:20" : "14:20") : (time as string),
          walk: onSite ? "On site: classroom handover" : centre.id === "castleknock" ? pick(["8 minute walk", "12 minute walk", "6 minute walk"]) : "10 minute walk",
          staffIds: [st[n % st.length].id, st[(n + 2) % st.length].id].filter((v, k, a) => a.indexOf(v) === k), childIds: kids.map((k) => k.id) };
        COLLECTION_GROUPS.push(g);
        kids.forEach((k) => {
          const att = ATTENDANCE.find((a) => a.childId === k.id);
          COLLECTIONS.push({ groupId: g.id, childId: k.id, date: DEMO_DATE,
            state: att?.state === "absent" ? "absent_notified" : infants ? "handed_over" : "expected", by: infants ? g.staffIds[0] : undefined, at: infants ? g.time : undefined });
        });
      });
    });
  });
})();

/* ── rota: Mon 14 to Fri 18 December ───────────────────────────────────── */
export const WEEK = DAYS.map((_, i) => addDays("2026-12-14", i));
export const SHIFTS: Shift[] = [];
export const expectedOn = (centre: CentreId, date: string, enrolments: Enrolment[] = ENROLMENTS) =>
  enrolments.filter((e) => e.centreId === centre && e.service === "afterschool" && (e.status === "active" || (e.status === "starting" && e.start <= date)) && e.days.includes(dayOf(date) as Day)).length;
(() => {
  let n = 0;
  WEEK.forEach((date) => {
    const day = dayOf(date) as Day;
    CENTRES.forEach((c) => {
      const s = sessionFor(c.id);
      const need = Math.ceil(expectedOn(c.id, date) / s.ratio);
      const pool = EMPLOYEES.filter((e) => e.centreId === c.id && !e.role.includes("Relief") && e.availability.includes(day));
      const want = c.id === "castleknock" && day === "Wed" ? 4 : Math.min(pool.length, need + (n % 3 === 0 ? 1 : 0));
      pool.slice(0, Math.max(want, Math.min(need, pool.length))).forEach((e, k) => {
        SHIFTS.push({ id: "SH-" + ++n, empId: e.id, centreId: c.id, date, start: k === 0 ? "13:00" : "13:30", end: k === 0 ? "18:00" : k % 2 ? "18:00" : "17:30", breakMins: 20, status: "scheduled" });
      });
      if (c.id === "luttrellstown") ["e-28", "e-29", "e-32"].forEach((id) => {
        SHIFTS.push({ id: "SH-" + ++n, empId: id, centreId: c.id, date, start: "08:45", end: "12:15", breakMins: 0, status: "scheduled" });
      });
    });
  });
  // Story 4: Ciarán Doyle is off sick tomorrow, leaving Castleknock one short.
  SHIFTS.filter((s) => s.empId === "e-17" && s.date === "2026-12-16").forEach((s) => (s.status = "absent"));
})();
export const LEAVE: Leave[] = [
  { id: "LV-01", empId: "e-17", from: "2026-12-16", to: "2026-12-16", kind: "Sick leave", status: "approved", note: "Phoned Gráinne at 08:10. Expects to be back Thursday." },
  { id: "LV-02", empId: "e-11", from: "2026-12-21", to: "2026-12-23", kind: "Annual leave", status: "pending", note: "Christmas camp week" },
  { id: "LV-03", empId: "e-24", from: "2027-01-07", to: "2027-01-08", kind: "Training", status: "pending", note: "Lámh signing course" },
  { id: "LV-04", empId: "e-30", from: "2026-12-22", to: "2026-12-23", kind: "Annual leave", status: "pending", note: "" },
  { id: "LV-05", empId: "e-06", from: "2026-11-20", to: "2026-11-20", kind: "Annual leave", status: "approved", note: "" },
];
export const TIMESHEETS: Timesheet[] = EMPLOYEES.filter((e) => e.centreId !== "head").map((e, i) => {
  const scheduled = SHIFTS.filter((s) => s.empId === e.id && s.date <= "2026-12-18").reduce((t, s) => {
    const [h1, m1] = s.start.split(":").map(Number), [h2, m2] = s.end.split(":").map(Number);
    return t + (h2 * 60 + m2 - h1 * 60 - m1 - s.breakMins) / 60;
  }, 0);
  const odd = i % 11 === 4;
  return { empId: e.id, week: "2026-12-14", scheduled: Math.round(scheduled * 10) / 10, recorded: Math.round((scheduled + (odd ? 1.5 : 0)) * 10) / 10,
    status: odd ? "exception" : i % 3 === 0 ? "approved" : "open", note: odd ? "Stayed late: two late collections on Thursday" : undefined };
});

/* ── camps ─────────────────────────────────────────────────────────────── */
const SUMMER_THEMES = ["Superheroes", "Around the World", "Science Lab", "Under the Sea", "Sports Stars", "Art Attack", "Mystery Detectives", "Showtime"];
export const CAMPS: Camp[] = [
  ...(["castleknock", "luttrellstown", "pelletstown"] as CentreId[]).map((c, k) => ({ id: "CAMP-HAL26-" + c, season: "Halloween" as const, title: "Halloween Camp 2026", from: "2026-10-26", to: "2026-10-30", centreId: c, capacity: 40, price: 165, theme: "Spooky science" })),
  ...(["castleknock", "luttrellstown"] as CentreId[]).map((c) => ({ id: "CAMP-XMS26-" + c, season: "Christmas" as const, title: "Christmas Camp 2026", from: "2026-12-21", to: "2026-12-23", centreId: c, capacity: 36, price: 105, theme: "Elf workshop" })),
  ...(["castleknock", "luttrellstown", "pelletstown"] as CentreId[]).map((c) => ({ id: "CAMP-MT27-" + c, season: "Mid-term" as const, title: "February Mid-term Camp 2027", from: "2027-02-15", to: "2027-02-19", centreId: c, capacity: 40, price: 165, theme: "Inventors week" })),
  ...(["castleknock", "luttrellstown", "pelletstown"] as CentreId[]).map((c) => ({ id: "CAMP-EAS27-" + c, season: "Easter" as const, title: "Easter Camp 2027", from: "2027-03-29", to: "2027-04-02", centreId: c, capacity: 40, price: 165, theme: "Spring into Easter" })),
  ...SUMMER_THEMES.flatMap((theme, w) => (["castleknock", "luttrellstown"] as CentreId[]).map((c) => ({ id: "CAMP-SUM27-W" + (w + 1) + "-" + c, season: "Summer" as const, title: "Summer Camp 2027, week " + (w + 1),
    from: addDays("2027-06-28", w * 7), to: addDays("2027-07-02", w * 7), centreId: c, capacity: 48, price: 185, theme }))),
];
export const CAMP_BOOKINGS: CampBooking[] = [];
(() => {
  let n = 0;
  const enrolledFams = FAMILIES.filter((f) => ENROLMENTS.some((e) => e.familyId === f.id));
  CAMPS.forEach((camp, ci) => {
    const fill = camp.season === "Halloween" ? 34 + (ci % 5) : camp.season === "Christmas" ? 28 + ci % 6 : camp.season === "Summer" ? (camp.from < "2027-07-20" ? 12 + ci % 6 : 6 + ci % 4) : camp.season === "Mid-term" ? 18 + ci % 7 : 9 + ci % 5;
    for (let i = 0; i < fill; i++) {
      const f = enrolledFams[(ci * 17 + i * 7) % enrolledFams.length];
      if (f.id === BRENNAN.id && camp.season !== "Halloween") continue;
      const c = CHILDREN.find((x) => x.familyId === f.id && x.cls !== "Preschool");
      if (!c || CAMP_BOOKINGS.some((b) => b.campId === camp.id && b.childId === c.id)) continue;
      CAMP_BOOKINGS.push({ id: "CB-" + ++n, campId: camp.id, familyId: f.id, childId: c.id, status: "confirmed", paid: camp.season === "Halloween" || R() > 0.25, created: addDays(camp.from, -between(10, 60)), details: {} });
    }
  });
  CAMP_BOOKINGS.push({ id: "CB-" + ++n, campId: "CAMP-HAL26-castleknock", familyId: BRENNAN.id, childId: cillian.id, status: "confirmed", paid: true, created: "2026-10-02", details: { "T-shirt": "Age 7-8" } });
})();

/* ── campaigns, templates, communications ──────────────────────────────── */
export const CAMPAIGNS: Campaign[] = [
  { id: "CMP-01", name: "January places (Christmas push)", status: "live", channel: "Email, Facebook, website banner", audience: "Local families with consent, past enquirers", audienceIds: [], start: "2026-12-01", owner: "e-01", brief: "Promote January afterschool places at Pelletstown and Broombridge before schools close for Christmas." },
  { id: "CMP-02", name: "Summer Camps 2027", status: "scheduled", channel: "Email, Instagram, website", audience: "All families with marketing consent", audienceIds: [], start: "2027-01-12", owner: "e-04", brief: "Eight themed weeks at Castleknock and Luttrellstown. Existing families book first." },
  { id: "CMP-03", name: "Preschool applications 2027/28", status: "live", channel: "Jotform, Facebook, local noticeboards", audience: "Families with children born 2023", audienceIds: [], start: "2026-11-02", owner: "e-28", brief: "ECCE places at Luttrellstown for September 2027." },
  { id: "CMP-04", name: "September afterschool intake", status: "live", channel: "Website expression of interest, school newsletters", audience: "Junior infant families at the six schools", audienceIds: [], start: "2026-10-12", owner: "e-01", brief: "Collect expressions of interest ahead of the March allocation round." },
  { id: "CMP-05", name: "Existing families: Christmas and new year", status: "completed", channel: "Email", audience: "All enrolled families", audienceIds: [], start: "2026-12-08", owner: "e-04", brief: "Christmas closing dates, Christmas camp, January fees and the collection policy update." },
];
const T = (id: string, name: string, kind: "service" | "marketing", stage: string, subject: string, body: string): Template => ({ id, name, kind, stage, subject, body });
export const TEMPLATES: Template[] = [
  T("TPL-01", "Enquiry acknowledgement", "service", "Enquiry", "We have your enquiry for {child}", "Hi {parent},\n\nThanks for your enquiry about {service} at {centre} for {child}. We have the details you sent and you will not need to type them again.\n\nWe will be in touch within two working days about places for {intake}.\n\nSchool Kids Aloud"),
  T("TPL-02", "Waiting-list confirmation", "service", "Waiting list", "{child} is on the {centre} waiting list", "Hi {parent},\n\n{child} is on our waiting list for {service} at {centre} ({days}). We contact families in March about September places, and sooner if a place opens up.\n\nSchool Kids Aloud"),
  T("TPL-03", "Waiting-list update", "service", "Waiting list", "An update on your place at {centre}", "Hi {parent},\n\nA quick update on {child}'s place at {centre}. You are still on our list for {intake} and we will be in touch as soon as a place matches your days.\n\nSchool Kids Aloud"),
  T("TPL-04", "Place offer", "service", "Offer", "A place for {child} at {centre}", "Hi {parent},\n\nGood news. We can offer {child} a place in {service} at {centre} on {days}, starting {start}.\n\nPlease accept or decline by {expires}. When you accept, your registration form opens with everything you already told us filled in.\n\nSchool Kids Aloud"),
  T("TPL-05", "Offer reminder", "service", "Offer", "Your place at {centre} is held until {expires}", "Hi {parent},\n\nJust a reminder that {child}'s place at {centre} is held for you until {expires}.\n\nSchool Kids Aloud"),
  T("TPL-06", "Registration invitation", "service", "Registration", "Complete {child}'s registration", "Hi {parent},\n\n{child}'s registration is ready. We have already filled in what you gave us at enquiry, so you only need to add the missing pieces: emergency contacts, health details and consents.\n\nSchool Kids Aloud"),
  T("TPL-07", "Registration reminder", "service", "Registration", "A few details left for {child}", "Hi {parent},\n\n{child}'s registration is nearly done. There are {missing} details left to add.\n\nSchool Kids Aloud"),
  T("TPL-08", "Welcome pack", "service", "Onboarding", "Welcome to School Kids Aloud {centre}", "Hi {parent},\n\nWelcome to {centre}. {child} starts on {start} ({days}).\n\nYour centre manager is {manager}. Collection is from {school} and our team will meet {child} there. Please bring a named water bottle and indoor shoes.\n\nPlease read and acknowledge the Collection Policy and the Fees and Payment Terms in your parent portal before the first day.\n\nSchool Kids Aloud"),
  T("TPL-09", "Start date reminder", "service", "Onboarding", "{child} starts on {start}", "Hi {parent},\n\nA reminder that {child} starts at {centre} on {start}. {manager} will be there to meet you.\n\nSchool Kids Aloud"),
  T("TPL-10", "Policy update", "service", "Policy", "We have updated our {policy}", "Hi {parent},\n\nWe have updated our {policy}. Please read it and acknowledge it in your parent portal.\n\nSchool Kids Aloud"),
  T("TPL-11", "Absence received", "service", "Daily care", "We have {child}'s absence", "Hi {parent},\n\nThanks for letting us know. We have marked {child} absent today and told the collection team.\n\nSchool Kids Aloud"),
  T("TPL-12", "Camp booking confirmation", "service", "Camps", "{child} is booked for {camp}", "Hi {parent},\n\n{child} is booked for {camp} at {centre}. We used the details already on {child}'s record and you confirmed they are up to date.\n\nSchool Kids Aloud"),
  T("TPL-13", "Fee statement", "service", "Finance", "Your School Kids Aloud statement", "Hi {parent},\n\nYour statement for {month} is ready in the parent portal. Balance: {balance}.\n\nSchool Kids Aloud"),
  T("TPL-14", "Centre notice", "service", "Centre", "A notice from {centre}", "Hi {parent},\n\n{notice}\n\nSchool Kids Aloud {centre}"),
  T("TPL-15", "Camp announcement", "marketing", "Camps", "{camp} bookings are open", "Hi {parent},\n\n{camp} bookings are open. Existing families can book in the portal in under a minute: we already have {child}'s details.\n\nSchool Kids Aloud"),
  T("TPL-16", "Places available", "marketing", "Campaign", "Afterschool places at {centre} for January", "Hi {parent},\n\nWe have a small number of afterschool places at {centre} from January. Reply to this email or apply on our website and we will hold a place while we talk.\n\nSchool Kids Aloud"),
  T("TPL-17", "Sibling invitation", "marketing", "Campaign", "A place for {child}'s brother or sister", "Hi {parent},\n\nSiblings of children already with us get priority. If {child}'s brother or sister needs a place, reply and we will add them in one step.\n\nSchool Kids Aloud"),
  T("TPL-18", "Preschool open morning", "marketing", "Campaign", "Preschool open morning at Luttrellstown", "Hi {parent},\n\nCome and see our preschool room at Luttrellstown on Saturday 23 January, 10:00 to 12:00.\n\nSchool Kids Aloud"),
];

export const COMMS: Comm[] = [];
(() => {
  let n = 0;
  const add = (c: Omit<Comm, "id">) => COMMS.push({ id: "MSG-" + ++n, ...c });
  APPLICATIONS.forEach((a) => {
    const g = GUARDIANS.find((x) => x.id === a.guardianId)!;
    add({ familyId: a.familyId, channel: a.source === "Phone" ? "Phone" : "Email", direction: "in", kind: "service", subject: a.source === "Phone" ? "Phone enquiry" : "New enquiry from " + a.submission.channel, body: a.notes || "Enquiry received for " + a.intake + ".", at: a.submission.received || a.created, status: "received", by: g.first + " " + g.last });
    if (a.stage !== "new") add({ familyId: a.familyId, channel: "Email", direction: "out", kind: "service", subject: "We have your enquiry", body: "Acknowledgement sent.", at: a.created + "T09:10", status: "opened", by: "Megan Doherty", templateId: "TPL-01" });
    if (a.stage === "waitlist") add({ familyId: a.familyId, channel: "Email", direction: "out", kind: "service", subject: "On the waiting list", body: "Waiting-list confirmation.", at: a.lastContact + "T10:20", status: "delivered", by: "Megan Doherty", templateId: "TPL-02" });
    if (a.stage === "registration") add({ familyId: a.familyId, channel: "Email", direction: "out", kind: "service", subject: "Complete your registration", body: "Registration invitation.", at: addDays(a.created, 7) + "T11:00", status: "opened", by: "Admissions Coordinator agent", templateId: "TPL-06" });
  });
  add({ familyId: BRENNAN.id, channel: "Email", direction: "out", kind: "service", subject: "We have updated our Collection Policy", body: "Version 4 adds a password for third-party collection.", at: "2026-12-01T10:00", status: "opened", by: "Laura Fitzpatrick", templateId: "TPL-10" });
  add({ familyId: BRENNAN.id, channel: "Portal", direction: "in", kind: "service", subject: "Policy acknowledged", body: "Aoife acknowledged the Collection Policy v4.", at: "2026-12-02T21:14", status: "received", by: "Aoife Brennan" });
  add({ familyId: BRENNAN.id, channel: "Email", direction: "out", kind: "marketing", subject: "Halloween Camp is booked", body: "Cillian is booked for Halloween Camp 2026.", at: "2026-10-02T09:30", status: "opened", by: "Megan Doherty", templateId: "TPL-12" });
  add({ familyId: BRENNAN.id, channel: "SMS", direction: "in", kind: "service", subject: "Absence", body: "Cillian off today, temperature. Aoife", at: "2026-11-24T08:02", status: "received", by: "Aoife Brennan" });
  add({ familyId: WHELAN.id, channel: "Email", direction: "out", kind: "service", subject: "Registration approved", body: "Ella's registration is approved. Welcome pack to follow.", at: "2026-12-11T15:20", status: "delivered", by: "Megan Doherty" });
})();

/* ── finance (fictional demo rates) ────────────────────────────────────── */
export const FEES: FeeLine[] = [];
export const FUNDING: Funding[] = [];
export const OVERDUE_FAMILIES: string[] = [];
(() => {
  let n = 0, fn = 0;
  const famsWithEnr = FAMILIES.filter((f) => ENROLMENTS.some((e) => e.familyId === f.id && e.status === "active"));
  famsWithEnr.forEach((f, i) => {
    const enr = ENROLMENTS.filter((e) => e.familyId === f.id && e.status === "active");
    const weekly = enr.reduce((t, e) => t + e.weeklyFee, 0);
    const pre = enr.find((e) => e.service === "preschool");
    if (pre) FUNDING.push({ id: "FND-" + ++fn, familyId: f.id, childId: pre.childId, scheme: "ECCE", ref: "ECCE-" + between(200000, 299999), weekly: 0, hours: 15, status: "active", expires: "2027-06-25" });
    const ncsWeekly = f.ncs ? Math.round(weekly * (R() > 0.6 ? 0.45 : 0.12)) : 0;
    if (f.ncs) FUNDING.push({ id: "FND-" + ++fn, familyId: f.id, childId: enr[0].childId, scheme: ncsWeekly / Math.max(weekly, 1) > 0.2 ? "NCS income-assessed" : "NCS universal",
      ref: "CHICK-" + between(10000000, 99999999).toString(36).toUpperCase(), weekly: ncsWeekly, hours: enr[0].days.length * 4,
      status: i % 13 === 3 ? "expiring" : i % 19 === 7 ? "awaiting CHICK" : i % 23 === 11 ? "reconcile" : "active", expires: i % 13 === 3 ? addDays(DEMO_DATE, 12) : addDays(DEMO_DATE, 90 + (i % 200)) });
    const overdue = i % 17 === 6;
    for (let w = 0; w < 6; w++) {
      const date = addDays("2026-11-02", w * 7);
      const centreId = enr[0].centreId;
      FEES.push({ id: "FEE-" + ++n, familyId: f.id, date, kind: pre && enr.length === 1 ? "Preschool fees" : "Afterschool fees", amount: weekly, ref: "INV-" + (24000 + n), centreId });
      if (ncsWeekly) FEES.push({ id: "FEE-" + ++n, familyId: f.id, date, kind: "NCS subsidy", amount: -ncsWeekly, ref: "NCS", centreId });
      const skip = overdue && w >= 3;
      if (!skip) FEES.push({ id: "FEE-" + ++n, familyId: f.id, date: addDays(date, 3), kind: "Payment", amount: -(weekly - ncsWeekly), ref: "Direct debit", centreId });
    }
    if (overdue) OVERDUE_FAMILIES.push(f.id);
    if (i % 29 === 9) FEES.push({ id: "FEE-" + ++n, familyId: f.id, date: "2026-12-03", kind: "Late collection", amount: 20, ref: "18:20 collection", centreId: enr[0].centreId });
  });
  CAMP_BOOKINGS.forEach((b) => {
    const camp = CAMPS.find((c) => c.id === b.campId)!;
    FEES.push({ id: "FEE-" + ++n, familyId: b.familyId, date: b.created, kind: "Camp", amount: camp.price, ref: camp.title, centreId: camp.centreId });
    if (b.paid) FEES.push({ id: "FEE-" + ++n, familyId: b.familyId, date: addDays(b.created, 1), kind: "Payment", amount: -camp.price, ref: "Card", centreId: camp.centreId });
  });
})();

/* ── restricted care records ───────────────────────────────────────────── */
export const INCIDENTS: Incident[] = (() => {
  const kid = (c: CentreId, k: number) => ENROLMENTS.filter((e) => e.centreId === c && e.status === "active")[k].childId;
  return [
    { id: "INC-118", childId: kid("pelletstown", 4), centreId: "pelletstown", date: "2026-12-14", kind: "Accident", summary: "Grazed knee in the yard during tag. Cleaned and plaster applied.", recordedBy: "e-12", parentInformed: true, status: "closed" },
    { id: "INC-119", childId: kid("castleknock", 9), centreId: "castleknock", date: "2026-12-14", kind: "Accident", summary: "Bumped head on table edge. Cold compress, monitored for 30 minutes, no symptoms.", recordedBy: "e-18", parentInformed: true, status: "open" },
    { id: "INC-120", childId: kid("broombridge", 2), centreId: "broombridge", date: "2026-12-11", kind: "Incident", summary: "Disagreement over a game. Both children supported to resolve it.", recordedBy: "e-08", parentInformed: true, status: "closed" },
    { id: "MED-031", childId: cillian.id, centreId: "castleknock", date: "2026-12-10", kind: "Medication", summary: "Two puffs of blue inhaler at 15:40 after football, per signed consent.", recordedBy: "e-16", parentInformed: true, status: "closed" },
  ];
})();

/* ── tasks ─────────────────────────────────────────────────────────────── */
export const TASKS: Task[] = [
  { id: "TSK-01", title: "Prepare Broombridge January offers", centreId: "head", ref: "broombridge", assignee: "e-01", due: "2026-12-16", source: "Capacity Planner", done: false },
  { id: "TSK-02", title: "Find cover for Castleknock, Wed 14:30 to 16:30", centreId: "castleknock", ref: "SH-cover", assignee: "e-16", due: "2026-12-16", source: "Workforce Coordinator", done: false },
  { id: "TSK-03", title: "Welcome pack for Ella Whelan", centreId: "castleknock", ref: WHELAN_APP.id, assignee: "e-01", due: "2026-12-18", source: "Onboarding sequence", done: false },
  { id: "TSK-04", title: "Chase 23 families for Collection Policy v4", centreId: "head", ref: "POL-02", assignee: "e-04", due: "2026-12-18", source: "Compliance Assistant", done: false },
  { id: "TSK-05", title: "First aid renewal: book Gráinne Moran", centreId: "castleknock", ref: "e-16", assignee: "e-02", due: "2026-12-30", source: "Compliance Assistant", done: false },
  { id: "TSK-06", title: "Garda vetting renewal: Zofia Nowak", centreId: "head", ref: "e-34", assignee: "e-02", due: "2026-12-28", source: "Compliance Assistant", done: false },
  { id: "TSK-07", title: "Review duplicate family records (2)", centreId: "head", ref: "DUP-01", assignee: "e-01", due: "2026-12-17", source: "Admissions Coordinator", done: false },
  { id: "TSK-08", title: "Record Monday check-out time at Pelletstown", centreId: "pelletstown", ref: YESTERDAY_GAP.childId, assignee: "e-09", due: "2026-12-15", source: "Attendance check", done: false },
  { id: "TSK-09", title: "Close incident INC-119 follow-up call", centreId: "castleknock", ref: "INC-119", assignee: "e-16", due: "2026-12-16", source: "Daily care", done: false },
  { id: "TSK-10", title: "Approve December timesheets", centreId: "head", ref: "timesheets", assignee: "e-02", due: "2026-12-18", source: "Payroll calendar", done: false },
  { id: "TSK-11", title: "Reconcile NCS claims for November", centreId: "head", ref: "funding", assignee: "e-03", due: "2026-12-19", source: "Finance", done: false },
  { id: "TSK-12", title: "Christmas camp register check, Luttrellstown", centreId: "luttrellstown", ref: "CAMP-XMS26-luttrellstown", assignee: "e-28", due: "2026-12-18", source: "Camps", done: true },
];

/* ── automations ───────────────────────────────────────────────────────── */
export const AUTOMATIONS: Automation[] = [
  { id: "AUT-1", name: "New website enquiry", trigger: "New enquiry received (website form, Jotform, email or phone)", agentId: "admissions", enabled: true,
    conditions: ["Any centre", "Any service"],
    steps: [{ kind: "action", text: "Create or find the family record" }, { kind: "condition", text: "Check for a possible duplicate family" }, { kind: "action", text: "Capture requested centre, service and days" },
      { kind: "action", text: "Create an admissions task for Megan Doherty" }, { kind: "action", text: "Prepare the enquiry acknowledgement (TPL-01)" }, { kind: "action", text: "Update the admissions dashboard" }],
    runs: [{ at: DEMO_DATE + "T07:42", result: "Gallagher enquiry captured, acknowledgement prepared", ok: true, ref: GALLAGHER_APP.id }, { at: addDays(DEMO_DATE, -1) + "T21:06", result: "Possible duplicate flagged (DUP-01), held for review", ok: true, ref: "DUP-01" }] },
  { id: "AUT-2", name: "Place becomes available", trigger: "A session place becomes available", agentId: "capacity", enabled: true,
    conditions: ["Matching days", "Sibling priority first, then date on list", "Configurable rules, staff approve every offer"],
    steps: [{ kind: "action", text: "Find matching waiting-list entries" }, { kind: "condition", text: "Apply the configured matching rules" }, { kind: "action", text: "Present ranked recommendations" },
      { kind: "approval", text: "Staff approve the family" }, { kind: "action", text: "Reserve the place for 7 days" }, { kind: "action", text: "Prepare the place offer (TPL-04)" }],
    runs: [{ at: addDays(DEMO_DATE, -4) + "T09:00", result: "6 Broombridge places matched to 6 waiting families, awaiting approval", ok: true }] },
  { id: "AUT-3", name: "Offer accepted", trigger: "Parent accepts a place offer", agentId: "admissions", enabled: true, conditions: ["Offer not expired"],
    steps: [{ kind: "action", text: "Generate the registration, prefilled from the enquiry" }, { kind: "action", text: "Create the registration checklist" }, { kind: "action", text: "Assign the Admissions Coordinator" }, { kind: "action", text: "Prepare the confirmation email (TPL-06)" }],
    runs: [{ at: "2026-11-20T18:31", result: "Whelan registration generated with 14 of 24 fields already filled", ok: true, ref: WHELAN_APP.id }] },
  { id: "AUT-4", name: "Registration approved", trigger: "An authorised employee approves a completed registration", agentId: "admissions", enabled: true, conditions: ["All required fields present", "Required policies acknowledged"],
    steps: [{ kind: "action", text: "Confirm the enrolment" }, { kind: "action", text: "Update centre capacity" }, { kind: "action", text: "Add the child to upcoming starters" }, { kind: "action", text: "Create onboarding tasks in Work and the centre workspace" }, { kind: "action", text: "Prepare the welcome pack (TPL-08)" }],
    runs: [{ at: "2026-12-11T15:18", result: "Ella Whelan enrolled at Castleknock from 4 January", ok: true, ref: WHELAN_APP.id }] },
  { id: "AUT-5", name: "Start date approaching", trigger: "14 days before a child's start date", agentId: "parentcomms", enabled: true, conditions: ["Enrolment status: starting"],
    steps: [{ kind: "action", text: "Check outstanding documents and acknowledgements" }, { kind: "action", text: "Alert the centre manager" }, { kind: "action", text: "Prepare the parent reminder (TPL-09)" }, { kind: "action", text: "Add the child to the centre's register and collection group" }],
    runs: [{ at: DEMO_DATE + "T06:00", result: "7 January starters checked: 3 missing a policy acknowledgement", ok: true }] },
  { id: "AUT-6", name: "Employee absence", trigger: "A staff absence is recorded", agentId: "workforce", enabled: true, conditions: ["Shift within the next 7 days"],
    steps: [{ kind: "action", text: "Recalculate coverage against the configured staffing rule" }, { kind: "action", text: "Find suitable potential cover" }, { kind: "action", text: "Alert the centre manager" }, { kind: "approval", text: "Manager confirms any reassignment" }],
    runs: [{ at: DEMO_DATE + "T08:14", result: "Castleknock Wed 14:30 to 16:30: 3 of 4 staff. Three cover options found", ok: true, ref: "LV-01" }] },
  { id: "AUT-7", name: "Policy updated", trigger: "A new policy version is approved", agentId: "compliance", enabled: true, conditions: ["Audience: families, staff or both"],
    steps: [{ kind: "action", text: "Find the families and employees it applies to" }, { kind: "action", text: "Prepare notifications (TPL-10)" }, { kind: "action", text: "Track acknowledgements against the new version" }],
    runs: [{ at: "2026-12-01T10:00", result: "Collection Policy v4 sent to enrolled families", ok: true, ref: "POL-02" }] },
  { id: "AUT-8", name: "Camp booking", trigger: "An existing family requests a camp booking", agentId: "parentcomms", enabled: true, conditions: ["Family has an existing record", "Medical details confirmed in the last 12 months"],
    steps: [{ kind: "action", text: "Retrieve the child and contact details already on file" }, { kind: "condition", text: "Check available camp places" }, { kind: "action", text: "Ask only for missing or out-of-date details" }, { kind: "approval", text: "Confirm the booking (auto-approve when places are free)" }],
    runs: [{ at: "2026-10-02T09:28", result: "Cillian Brennan booked for Halloween Camp in 40 seconds", ok: true }] },
];

/* ── integrations: all simulated ───────────────────────────────────────── */
export const INTEGRATIONS: Integration[] = [
  { id: "INT-sharepoint", name: "Microsoft SharePoint", kind: "Documents, lists and internal records", status: "Simulated", direction: "Both ways", truth: "SharePoint for policy documents, Pulse for family and child records",
    lastSync: DEMO_DATE + "T14:10", mapping: [["Policies library", "Policy (with version)"], ["Staff documents list", "Employee documents"], ["Centre folders", "Centre documents"]], note: "SharePoint is where School Kids Aloud is building internal systems today. Pulse reads and files documents there rather than replacing it.", queue: [] },
  { id: "INT-m365", name: "Microsoft 365 and Outlook", kind: "Email and calendar", status: "Simulated", direction: "Both ways", truth: "Outlook for mailboxes, Pulse for who said what to which family",
    lastSync: DEMO_DATE + "T14:21", mapping: [["hello@ mailbox", "Communication (in)"], ["Sent items", "Communication (out)"], ["Calendars", "Work calendar"]], note: "Emails are drafted in Pulse and sent from the existing mailbox once approved.", queue: [] },
  { id: "INT-web", name: "Website enquiry form", kind: "Expression of interest", status: "Simulated", direction: "Into Pulse", truth: "Pulse, from the moment a form arrives",
    lastSync: DEMO_DATE + "T07:42", mapping: [["Child's first and last name", "Child"], ["Date of birth", "Child.dob"], ["Name of centre, school, class", "Application"], ["Your first name, email, phone", "Guardian"], ["Siblings attending", "Sibling flag"], ["Consent", "Contact permission"]],
    note: "Every field on today's expression-of-interest form maps to the record, so the parent never types it again.", queue: [] },
  { id: "INT-jotform", name: "Jotform", kind: "Preschool applications", status: "Simulated", direction: "Into Pulse", truth: "Pulse once imported",
    lastSync: addDays(DEMO_DATE, -1) + "T21:06", mapping: [["Child details", "Child"], ["Parent details", "Guardian"], ["Preferred start", "Application.intake"]],
    note: "The preschool link on the website goes to Jotform today. Submissions arrive as applications and are checked for duplicates first.", queue: [{ id: "Q-1", text: "Application matches an existing family by email (DUP-01). Held for review, nothing overwritten.", state: "review" }] },
  { id: "INT-childcare", name: "Existing childcare management software", kind: "Children, bookings, attendance", status: "Needs discovery", direction: "Into Pulse", truth: "To be agreed in discovery",
    lastSync: "", mapping: [["Children", "Child"], ["Bookings", "Enrolment"], ["Attendance", "Attendance"]], note: "Vendor not yet confirmed. Options are a one-off migration or a sync, depending on what the product allows. Nothing here assumes an API.", queue: [] },
  { id: "INT-workforce", name: "Existing workforce management software", kind: "Staff, rotas, hours", status: "Needs discovery", direction: "Into Pulse", truth: "To be agreed in discovery",
    lastSync: "", mapping: [["Employees", "Employee"], ["Shifts", "Shift"], ["Timesheets", "Timesheet"]], note: "Vendor not yet confirmed. Pulse can run rotas itself or read them from the current tool.", queue: [] },
  { id: "INT-funding", name: "NCS and ECCE records", kind: "Funding records and reconciliation", status: "Proposed", direction: "Into Pulse", truth: "Government systems remain the source of truth",
    lastSync: "", mapping: [["CHICK code", "Funding.ref"], ["Subsidised hours", "Funding.hours"], ["ECCE registration", "Funding (ECCE)"]], note: "Pulse keeps funding records and reconciliation tasks. It does not connect to government systems.", queue: [] },
];

/* ── agents ────────────────────────────────────────────────────────────── */
export const SKA_AGENTS: SkaAgent[] = [
  { id: "admissions", name: "Admissions Coordinator", tint: "#1d0ba6", shape: "crown-pebble", role: "Enquiry triage, follow-up drafts and registration progress",
    duties: ["Triage new enquiries within the hour", "Draft acknowledgements and follow-ups", "Chase incomplete registrations", "Flag possible duplicate families"],
    scope: ["Families: contact details", "Applications", "Registrations (no medical fields)", "Communications"], never: ["Decide who gets a place", "Send without staff approval", "See medical or safeguarding records"],
    records: ["Applications", "Families", "Registrations", "Communications"], instructions: "Reply in plain, warm Irish English. Never promise a place. Always say what the family will not need to type again.", paused: false },
  { id: "capacity", name: "Capacity Planner", tint: "#24c3cf", shape: "round", role: "Session availability, waiting-list matching and occupancy forecasts",
    duties: ["Watch session availability", "Match waiting families to free places using the configured rules", "Forecast occupancy for the next two intakes"],
    scope: ["Sessions and capacity", "Waiting lists", "Enrolments (days only)"], never: ["Offer a place without staff approval", "Change the matching rules"],
    records: ["Sessions", "Applications", "Offers", "Enrolments"], instructions: "Show the rule behind every match. Siblings first, then date on list, then days that fit.", paused: false },
  { id: "parentcomms", name: "Parent Communications", tint: "#ea7cc4", shape: "pill", role: "Welcome packs, reminders and communication drafts",
    duties: ["Prepare welcome packs from the child's record", "Start-date and policy reminders", "Camp confirmations"],
    scope: ["Families: contact details", "Enrolments", "Policies", "Templates"], never: ["Send marketing to families without consent", "Include medical details in emails"],
    records: ["Communications", "Templates", "Families"], instructions: "Use the family's own words where we have them. Short emails, one ask each.", paused: false },
  { id: "workforce", name: "Workforce Coordinator", tint: "#f58a2e", shape: "square", role: "Rota exceptions, available cover and HR reminders",
    duties: ["Recalculate coverage when absences land", "Find suitable cover by qualification, availability and travel", "Remind HR about expiring training"],
    scope: ["Rotas and shifts", "Employee availability and qualifications", "Leave"], never: ["Reassign staff without manager confirmation", "Judge staff suitability"],
    records: ["Shifts", "Employees", "Leave", "Timesheets"], instructions: "A calculated ratio is a guide, not proof of compliance. Always ask the manager to confirm.", paused: false },
  { id: "compliance", name: "Compliance Assistant", tint: "#10c18c", shape: "tall", role: "Missing documentation, expiry dates and evidence organisation",
    duties: ["Track policy acknowledgements by version", "Flag training and vetting expiries", "Organise inspection evidence by centre"],
    scope: ["Policies and acknowledgements", "Employee documents (dates only)", "Attendance completeness"], never: ["Write incident records", "Make safeguarding decisions", "Say a centre is compliant"],
    records: ["Policies", "Acknowledgements", "Employees"], instructions: "Report gaps and evidence. Never give a compliance verdict.", paused: false },
  { id: "marketing", name: "Marketing Assistant", tint: "#ffcf2e", shape: "wide", role: "Campaign preparation, audience selection and attribution",
    duties: ["Build audiences that respect consent and suppression", "Draft campaign emails", "Attribute enquiries to campaigns"],
    scope: ["Families: consent and contact", "Applications: source", "Campaigns"], never: ["Contact anyone without marketing consent", "Send without approval"],
    records: ["Campaigns", "Applications", "Communications"], instructions: "Every audience shows who was left out and why.", paused: false },
  { id: "executive", name: "Executive Assistant", tint: "#3a2fc4", shape: "crown-pebble", role: "Daily briefings, operational summaries and management actions",
    duties: ["Morning briefing for Jade", "Cross-centre summaries", "Turn questions into actions with owners"],
    scope: ["Summaries across all modules", "No raw medical or safeguarding detail"], never: ["Act without Jade's approval"],
    records: ["Everything, summarised"], instructions: "Lead with what needs Jade. Numbers the way people say them.", paused: false },
];

/* ── agent proposals awaiting approval ─────────────────────────────────── */
export const PROPOSALS: Proposal[] = [
  { id: "PRP-01", agentId: "capacity", title: "Offer Broombridge places to the waiting list", detail: "6 places free in January. " + BB_WAIT.length + " families waiting; the top match is the Hayes family (Saoirse, Mon to Fri" + (HAYES_APP.sibling ? ", sibling already enrolled" : "") + ").", kind: "offer", ref: HAYES_APP.id, status: "pending", created: DEMO_DATE + "T09:00" },
  { id: "PRP-02", agentId: "workforce", title: "Cover Castleknock on Wednesday", detail: "Ciarán Doyle is off sick. 42 children expected, 3 staff rostered, configured rule says 4. Jess Okafor is free and 9 minutes away.", kind: "cover", ref: "LV-01", status: "pending", created: DEMO_DATE + "T08:14" },
  { id: "PRP-03", agentId: "parentcomms", title: "Send welcome pack to the Whelan family", detail: "Ella starts at Castleknock on 4 January. Pack is drafted from her record.", kind: "comms", ref: WHELAN_APP.id, status: "pending", created: DEMO_DATE + "T06:05" },
  { id: "PRP-04", agentId: "compliance", title: "Remind 23 families about Collection Policy v4", detail: "Version 4 went out on 1 December. 23 enrolled families have not acknowledged it.", kind: "policy", ref: "POL-02", status: "pending", created: DEMO_DATE + "T06:30" },
  { id: "PRP-05", agentId: "admissions", title: "Review a possible duplicate family", detail: "A Jotform application shares an email with an enrolled Luttrellstown family. Nothing has been merged.", kind: "merge", ref: "DUP-01", status: "pending", created: addDays(DEMO_DATE, -1) + "T21:07" },
];

/* ── activity log ──────────────────────────────────────────────────────── */
export const LOG: LogEvent[] = [
  { id: "L-01", at: DEMO_DATE + "T07:42", who: "Website form", kind: "system", text: "New enquiry from Niamh Gallagher for Oisín, Pelletstown afterschool", ref: GALLAGHER_APP.id, centreId: "pelletstown" },
  { id: "L-02", at: DEMO_DATE + "T07:43", who: "Admissions Coordinator", kind: "agent", text: "Matched the enquiry to the January places campaign and drafted an acknowledgement", ref: GALLAGHER_APP.id },
  { id: "L-03", at: DEMO_DATE + "T08:14", who: "Gráinne Moran", kind: "team", text: "Recorded sick leave for Ciarán Doyle, Wednesday", ref: "LV-01", centreId: "castleknock" },
  { id: "L-04", at: DEMO_DATE + "T08:15", who: "Workforce Coordinator", kind: "exception", text: "Castleknock Wednesday 14:30 to 16:30: 3 staff for 42 children, configured rule needs 4", ref: "LV-01", centreId: "castleknock" },
  { id: "L-05", at: DEMO_DATE + "T09:00", who: "Capacity Planner", kind: "agent", text: "Ranked 6 waiting families against 6 Broombridge places", ref: "broombridge", centreId: "broombridge" },
  { id: "L-06", at: DEMO_DATE + "T13:34", who: "Aoibhinn Walsh", kind: "team", text: "Infants handed over from Broombridge ETNS classrooms", centreId: "broombridge" },
  { id: "L-07", at: DEMO_DATE + "T13:41", who: "Gráinne Moran", kind: "team", text: "Infant collections complete from three Castleknock schools", centreId: "castleknock" },
  { id: "L-08", at: addDays(DEMO_DATE, -1) + "T21:06", who: "Jotform", kind: "system", text: "Preschool application received, held as a possible duplicate", ref: "DUP-01", centreId: "luttrellstown" },
  { id: "L-09", at: addDays(DEMO_DATE, -1) + "T18:30", who: "Attendance check", kind: "exception", text: "One check-out time not recorded at Pelletstown on Monday", ref: YESTERDAY_GAP.childId, centreId: "pelletstown" },
  { id: "L-10", at: addDays(DEMO_DATE, -4) + "T11:20", who: "Megan Doherty", kind: "team", text: "Approved registration for Ella Whelan, Castleknock", ref: WHELAN_APP.id, centreId: "castleknock" },
];

