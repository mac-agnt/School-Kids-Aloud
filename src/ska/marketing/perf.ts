/* Campaign audiences and results. Results for campaigns that went out before
   the demo began are simulated constants; anything sent inside the demo is
   counted from the communications it wrote. Enquiries, offers and enrolments
   always come from the real application records. */
import { CAMPS, DEMO_DATE } from "../seed";
import type { SkaState } from "../store";
import { accountOf } from "../finance/money";
import type { Application, CentreId } from "../types";

/** Simulated reach for campaigns that ran before the demo date. */
const PRIOR: Record<string, { sent: number; opened: number; clicked: number }> = {
  "CMP-01": { sent: 412, opened: 251, clicked: 58 },
  "CMP-02": { sent: 0, opened: 0, clicked: 0 },
  "CMP-03": { sent: 186, opened: 104, clicked: 31 },
  "CMP-04": { sent: 640, opened: 377, clicked: 92 },
  "CMP-05": { sent: 229, opened: 171, clicked: 40 },
};

const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

export interface Perf {
  sent: number;
  opened: number;
  clicked: number;
  held: number;
  enquiries: Application[];
  offers: number;
  enrolled: number;
  simulated: boolean;
}

export function perfOf(s: SkaState, id: string): Perf {
  const comms = s.comms.filter((c) => c.campaignId === id);
  const apps = s.applications.filter((a) => a.campaignId === id);
  const offers = s.offers.filter((o) => apps.some((a) => a.id === o.appId)).length;
  const enrolled = apps.filter((a) => a.stage === "enrolled").length;
  const held = comms.filter((c) => c.status === "draft").length;
  if (comms.length) {
    const sent = comms.filter((c) => c.status !== "draft").length;
    const live = comms.filter((c) => c.status !== "draft");
    // Engagement is a fixed share picked by message id, so the picture never changes on reload.
    const opened = live.filter((c) => hash(c.id) % 100 < 58).length;
    const clicked = live.filter((c) => hash(c.id) % 100 < 17).length;
    return { sent, opened, clicked, held, enquiries: apps, offers, enrolled, simulated: true };
  }
  const p = PRIOR[id] || { sent: 0, opened: 0, clicked: 0 };
  return { ...p, held: 0, enquiries: apps, offers, enrolled, simulated: true };
}

/* ── Story 6: the targeted summer camp campaign ────────────────────────── */
export const STORY_ID = "CMP-06";
export const STORY_CLASSES = ["1st class", "2nd class", "3rd class", "4th class"];
export const STORY_CENTRES: CentreId[] = ["castleknock", "luttrellstown"];
export const STORY_DRAFT = {
  id: STORY_ID,
  name: "Summer Camps 2027: early booking for current families",
  channel: "Email",
  owner: "Marketing Agent",
  brief: "Give families already at Castleknock and Luttrellstown with children in 1st to 4th class first choice of the eight summer weeks before the public launch on 12 January.",
  window: "Thu 17 Dec, 19:30",
  windowIso: "2026-12-17T19:30",
  templateId: "TPL-15",
};

export type Exclusion = "consent" | "suppressed" | "overdue";
export const EXCLUSION_LABEL: Record<Exclusion, string> = {
  consent: "No marketing consent on file",
  suppressed: "Asked not to be contacted",
  overdue: "Overdue balance (rule excludes them)",
};

/** Who the targeted campaign reaches, and who it leaves out and why. */
export function storyAudience(s: SkaState, excludeOverdue: boolean) {
  const base = new Map<string, string[]>();
  s.enrolments
    .filter((e) => (e.status === "active" || e.status === "starting") && STORY_CENTRES.includes(e.centreId))
    .forEach((e) => {
      const c = s.children.find((x) => x.id === e.childId);
      if (!c || !STORY_CLASSES.includes(c.cls)) return;
      base.set(e.familyId, [...(base.get(e.familyId) || []), c.id]);
    });
  const summer = new Set(CAMPS.filter((c) => c.season === "Summer").map((c) => c.id));
  const included: string[] = [];
  const excluded: { familyId: string; reason: Exclusion }[] = [];
  base.forEach((_, fid) => {
    const f = s.families.find((x) => x.id === fid);
    if (!f) return;
    if (!f.marketingConsent) return excluded.push({ familyId: fid, reason: "consent" });
    if (f.suppressed) return excluded.push({ familyId: fid, reason: "suppressed" });
    if (excludeOverdue && accountOf(s, fid).overdue > 0.5) return excluded.push({ familyId: fid, reason: "overdue" });
    included.push(fid);
  });
  const overdueInAudience = included.filter((fid) => accountOf(s, fid).overdue > 0.5).length;
  // Families with a week already booked still get it: the message offers the weeks they have not booked.
  const alreadyBooked = included.filter((fid) => s.campBookings.some((b) => b.familyId === fid && summer.has(b.campId))).length;
  return { base: base.size, included, excluded, children: base, overdueInAudience, alreadyBooked };
}

/* ── saved audiences: live counts from the store ───────────────────────── */
export interface Segment {
  id: string;
  name: string;
  rule: string;
  families: string[];
}
const famsWhere = (s: SkaState, pred: (familyId: string) => boolean) => s.families.filter((f) => pred(f.id)).map((f) => f.id);
const active = (s: SkaState, fid: string) => s.enrolments.some((e) => e.familyId === fid && (e.status === "active" || e.status === "starting"));

export function segments(s: SkaState): Segment[] {
  const byCentre = (c: CentreId, label: string): Segment => ({
    id: "seg-" + c, name: "Families at " + label, rule: "Enrolled or starting at " + label,
    families: famsWhere(s, (fid) => s.enrolments.some((e) => e.familyId === fid && e.centreId === c && (e.status === "active" || e.status === "starting"))),
  });
  const summer = new Set(CAMPS.filter((c) => c.season === "Summer").map((c) => c.id));
  const camped = (fid: string) => s.campBookings.some((b) => b.familyId === fid);
  return [
    { id: "seg-all", name: "All current families", rule: "Any active or starting place", families: famsWhere(s, (fid) => active(s, fid)) },
    byCentre("broombridge", "Broombridge"),
    byCentre("pelletstown", "Pelletstown"),
    byCentre("castleknock", "Castleknock"),
    byCentre("phoenix", "Phoenix Park"),
    byCentre("luttrellstown", "Luttrellstown"),
    { id: "seg-1to4", name: "1st to 4th class", rule: "Current families with a child in 1st to 4th class",
      families: famsWhere(s, (fid) => active(s, fid) && s.children.some((c) => c.familyId === fid && STORY_CLASSES.includes(c.cls))) },
    { id: "seg-pre", name: "Preschool families", rule: "A child in preschool (ECCE)",
      families: famsWhere(s, (fid) => s.enrolments.some((e) => e.familyId === fid && e.service === "preschool" && e.status !== "ended")) },
    { id: "seg-camps", name: "Have booked a camp", rule: "Any camp booking since Halloween 2026", families: famsWhere(s, camped) },
    { id: "seg-nosummer", name: "Camp families, no summer week yet", rule: "Booked a camp before, no Summer 2027 booking",
      families: famsWhere(s, (fid) => camped(fid) && !s.campBookings.some((b) => b.familyId === fid && summer.has(b.campId))) },
    { id: "seg-waiting", name: "Enquired, not yet placed", rule: "Open enquiry or on a waiting list",
      families: famsWhere(s, (fid) => s.applications.some((a) => a.familyId === fid && (a.stage === "new" || a.stage === "contacted" || a.stage === "waitlist"))) },
  ];
}
export const consented = (s: SkaState, ids: string[]) => ids.filter((id) => {
  const f = s.families.find((x) => x.id === id);
  return !!f && f.marketingConsent && !f.suppressed;
});

