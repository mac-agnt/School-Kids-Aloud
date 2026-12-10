/* Everything a person (or an approved agent proposal) can do to the shared
   records. Each action writes one connected change and leaves an audit line.
   Module-specific actions may live beside their pages; they use update() and log() the same way. */
import { DEMO_DATE, addDays, buildRegistrationFields, centreById, daysBetween, empName, fmtDate, sessionFor } from "./seed";
import { actor, getState, log, nextId, nowIso, toast, update, type SkaState } from "./store";
import { app, centrePlaces, child, coverage, fam, places, primaryOf, regProgress } from "./derive";
import type { Application, CentreId, Day, Comm, ServiceId, Task, Role } from "./types";
import { ONBOARD_STEPS, type OnboardStep } from "./types";

/* ── templates ─────────────────────────────────────────────────────────── */
export function fillTemplate(text: string, vars: Record<string, string>) {
  return text.replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined ? vars[k] : m));
}
export function varsFor(s: SkaState, appId?: string, familyId?: string): Record<string, string> {
  const a = appId ? app(s, appId) : s.applications.find((x) => x.familyId === familyId);
  const fid = a?.familyId || familyId || "";
  const g = primaryOf(s, fid);
  const c = child(s, a?.childId) || s.children.find((x) => x.familyId === fid);
  const centre = centreById(a?.centreId || c?.centreId);
  const offer = a ? s.offers.find((o) => o.appId === a.id) : undefined;
  const reg = a ? s.registrations.find((r) => r.appId === a.id) : undefined;
  return {
    parent: g?.first || "there", child: c?.first || "your child", centre: centre?.name || "School Kids Aloud",
    service: a ? (a.service === "preschool" ? "preschool" : a.service === "hourclub" ? "Hour Club" : "afterschool") : "afterschool",
    intake: a?.intake || "", days: (offer?.days || a?.days || []).join(", "), start: a ? fmtDate(a.start, true) : "",
    expires: offer ? fmtDate(offer.expires, true) : "", manager: centre ? empName(centre.managerId) : "", school: c?.school || "",
    missing: reg ? String(regProgress(s, reg).missing.length) : "", policy: "Collection Policy", camp: "Summer Camp 2027",
  };
}

export function draftComm(d: SkaState, familyId: string, templateId: string, vars: Record<string, string>, extra: Partial<Comm> = {}): Comm {
  const t = d.templates.find((x) => x.id === templateId)!;
  const c: Comm = { id: nextId(d, "MSG"), familyId, channel: "Email", direction: "out", kind: t.kind, subject: fillTemplate(t.subject, vars), body: fillTemplate(t.body, vars),
    at: nowIso(d), status: "draft", by: actor(d), templateId, ...extra };
  d.comms.unshift(c);
  return c;
}

/** Simulated send: nothing leaves the browser. Marketing respects consent and suppression. */
export function sendComm(commId: string) {
  update((d) => {
    const c = d.comms.find((x) => x.id === commId);
    if (!c) return;
    const f = fam(d, c.familyId);
    if (c.kind === "marketing" && (!f?.marketingConsent || f.suppressed)) {
      c.status = "draft";
      log(d, { who: "Pulse", kind: "exception", text: "Held a marketing email: " + (f ? "the " + f.name + " family" : "this family") + " has not consented", ref: c.familyId });
      return;
    }
    c.status = "sent";
    c.at = nowIso(d);
    log(d, { who: actor(d), kind: "team", text: "Sent “" + c.subject + "” (simulated)", ref: c.familyId });
  });
}

function runAuto(d: SkaState, id: string, result: string, ref?: string) {
  const a = d.automations.find((x) => x.id === id);
  if (a && a.enabled) a.runs.unshift({ at: nowIso(d), result, ok: true, ref });
}
function addTask(d: SkaState, t: Omit<Task, "id" | "done">) {
  d.tasks.unshift({ id: nextId(d, "TSK"), done: false, ...t });
}

/* ── enquiries ─────────────────────────────────────────────────────────── */
export interface EnquiryInput {
  parentFirst: string;
  parentLast: string;
  email: string;
  phone: string;
  childFirst: string;
  childLast: string;
  dob: string;
  school: string;
  cls: string;
  centreId: CentreId;
  service: ServiceId;
  days: Day[];
  start: string;
  source: Application["source"];
  campaignId?: string;
  sibling: boolean;
  notes: string;
  marketing: boolean;
}

/** A new enquiry creates (or finds) the family once. Possible duplicates are flagged, never merged. */
export function createEnquiry(inp: EnquiryInput): string {
  let id = "";
  update((d) => {
    const famId = nextId(d, "FAM");
    const surname = inp.parentLast || inp.childLast;
    d.families.push({ id: famId, name: surname, address: "", eircode: "", created: DEMO_DATE, source: inp.source, marketingConsent: inp.marketing, suppressed: false, ncs: false, tags: [] });
    const gId = nextId(d, "G");
    d.guardians.push({ id: gId, familyId: famId, first: inp.parentFirst, last: inp.parentLast, relation: "Mother", email: inp.email, phone: inp.phone, primary: true });
    const chId = nextId(d, "CH");
    d.children.push({ id: chId, familyId: famId, first: inp.childFirst, last: inp.childLast || surname, dob: inp.dob, school: inp.school, cls: inp.cls, status: "prospective",
      medical: "", dietary: "", needs: "", medicalConfirmed: "", photoConsent: false, collectors: [{ name: inp.parentFirst + " " + inp.parentLast, relation: "Parent", phone: inp.phone, verified: true }], emergency: [] });
    id = nextId(d, "ENQ");
    const intake = inp.start >= "2027-08-01" ? "September 2027" : "January 2027";
    const a: Application = {
      id, familyId: famId, childId: chId, guardianId: gId, service: inp.service, centreId: inp.centreId, altCentres: [], intake, start: inp.start, days: inp.days,
      source: inp.source, campaignId: inp.campaignId, stage: "new", created: DEMO_DATE, lastContact: DEMO_DATE, assigneeId: "e-01", sibling: inp.sibling, notes: inp.notes,
      submission: { channel: inp.source === "Website form" ? "Website expression of interest" : inp.source, received: nowIso(d), ref: "WEB-" + (50000 + d.seq), fields: [
        ["Child's first name", inp.childFirst], ["Child's last name", inp.childLast], ["Date of birth", inp.dob], ["Type of service", inp.service], ["Name of centre", centreById(inp.centreId)!.name],
        ["School", inp.school], ["Class", inp.cls], ["Siblings attending", inp.sibling ? "Yes" : "No"], ["Your first name", inp.parentFirst], ["Your last name", inp.parentLast],
        ["Your email", inp.email], ["Your phone", inp.phone], ["Days needed", inp.days.join(", ")], ["Notes", inp.notes || ""]] },
    };
    d.applications.unshift(a);
    d.comms.unshift({ id: nextId(d, "MSG"), familyId: famId, channel: inp.source === "Phone" ? "Phone" : "Email", direction: "in", kind: "service", subject: "New enquiry", body: inp.notes || "Enquiry received.", at: nowIso(d), status: "received", by: inp.parentFirst + " " + inp.parentLast });
    log(d, { who: inp.source, kind: "system", text: "New enquiry from " + inp.parentFirst + " " + inp.parentLast + " for " + inp.childFirst + ", " + centreById(inp.centreId)!.name, ref: id, centreId: inp.centreId });
    // Duplicate check on email and phone: flag for a person to decide.
    const match = d.guardians.find((g) => g.id !== gId && ((inp.email && g.email.toLowerCase() === inp.email.toLowerCase()) || (inp.phone && g.phone.replace(/\s/g, "") === inp.phone.replace(/\s/g, ""))));
    if (match) {
      d.duplicates.unshift({ id: nextId(d, "DUP"), a: match.familyId, b: famId, reason: "New enquiry shares " + (match.email.toLowerCase() === inp.email.toLowerCase() ? "an email address" : "a phone number") + " with an existing family.", status: "open" });
      log(d, { who: "Admissions Coordinator", kind: "agent", text: "Possible duplicate family flagged. Nothing merged.", ref: famId });
    }
    draftComm(d, famId, "TPL-01", { ...varsFor(d, id), parent: inp.parentFirst, child: inp.childFirst });
    addTask(d, { title: "Follow up enquiry: " + inp.childFirst + " " + (inp.childLast || surname), centreId: "head", ref: id, assignee: "e-01", due: addDays(DEMO_DATE, 2), source: "New website enquiry" });
    runAuto(d, "AUT-1", "Enquiry captured for " + inp.childFirst + ", acknowledgement prepared" + (match ? ", possible duplicate flagged" : ""), id);
  });
  return id;
}

export function setStage(appId: string, stage: Application["stage"], note?: string) {
  update((d) => {
    const a = app(d, appId);
    if (!a) return;
    a.stage = stage;
    a.lastContact = DEMO_DATE;
    log(d, { who: actor(d), kind: "team", text: "Moved " + d.children.find((c) => c.id === a.childId)?.first + " to " + stage + (note ? ": " + note : ""), ref: appId, centreId: a.centreId });
  });
}
export function logContact(appId: string, note: string, channel: Comm["channel"] = "Phone") {
  update((d) => {
    const a = app(d, appId);
    if (!a) return;
    a.lastContact = DEMO_DATE;
    if (a.stage === "new") a.stage = "contacted";
    d.comms.unshift({ id: nextId(d, "MSG"), familyId: a.familyId, channel, direction: "out", kind: "service", subject: channel + " call", body: note, at: nowIso(d), status: "sent", by: actor(d) });
    log(d, { who: actor(d), kind: "team", text: "Logged a " + channel.toLowerCase() + " contact: " + note, ref: appId, centreId: a.centreId });
  });
}
export function assignApp(appId: string, empId: string) {
  update((d) => {
    const a = app(d, appId);
    if (a) a.assigneeId = empId;
    log(d, { who: actor(d), kind: "team", text: "Assigned to " + empName(empId), ref: appId });
  });
}
export function addToWaitlist(appId: string) {
  update((d) => {
    const a = app(d, appId);
    if (!a) return;
    a.stage = "waitlist";
    a.lastContact = DEMO_DATE;
    draftComm(d, a.familyId, "TPL-02", varsFor(d, appId)).status = "sent";
    log(d, { who: actor(d), kind: "team", text: "Added to the " + centreById(a.centreId)!.name + " waiting list, confirmation sent (simulated)", ref: appId, centreId: a.centreId });
  });
}

/* ── offers ────────────────────────────────────────────────────────────── */
/** Hold a place. Refuses when the session has no place left, so one place is never offered twice. */
export function reserveOffer(appId: string, opts: { centreId?: CentreId; days?: Day[]; expiresIn?: number } = {}): { ok: boolean; id?: string; why?: string } {
  const s = getState();
  const a = app(s, appId);
  if (!a) return { ok: false, why: "No such enquiry" };
  const centreId = opts.centreId || a.centreId;
  const ses = sessionFor(centreId, a.service === "preschool" ? "preschool" : "afterschool", a.intake);
  if (places(s, ses.id).available < 1) return { ok: false, why: "No place free at " + centreById(centreId)!.name + " for " + a.intake + ". Every place is enrolled or held by another offer." };
  if (s.offers.some((o) => o.appId === appId && ["reserved", "sent", "accepted"].includes(o.status))) return { ok: false, why: "This family already holds an offer." };
  let id = "";
  update((d) => {
    id = nextId(d, "OFF");
    d.offers.unshift({ id, appId, sessionId: ses.id, centreId, days: opts.days || a.days, status: "reserved", created: DEMO_DATE, expires: addDays(DEMO_DATE, opts.expiresIn ?? 7), approvedBy: actor(d) });
    const x = app(d, appId)!;
    x.stage = "offered";
    x.lastContact = DEMO_DATE;
    if (centreId !== x.centreId) x.centreId = centreId;
    log(d, { who: actor(d), kind: "team", text: "Reserved a " + centreById(centreId)!.name + " place for " + d.children.find((c) => c.id === x.childId)?.first + " until " + fmtDate(addDays(DEMO_DATE, opts.expiresIn ?? 7)), ref: appId, centreId });
    runAuto(d, "AUT-2", "Place reserved for " + d.children.find((c) => c.id === x.childId)?.first + " after staff approval", appId);
    d.proposals.filter((p) => p.kind === "offer" && p.ref === appId && p.status === "pending").forEach((p) => (p.status = "approved"));
  });
  return { ok: true, id };
}
export function sendOffer(offerId: string) {
  update((d) => {
    const o = d.offers.find((x) => x.id === offerId);
    if (!o) return;
    o.status = "sent";
    const c = draftComm(d, d.applications.find((a) => a.id === o.appId)!.familyId, "TPL-04", varsFor(d, o.appId));
    c.status = "sent";
    log(d, { who: actor(d), kind: "team", text: "Sent the place offer (simulated email)", ref: o.appId, centreId: o.centreId });
  });
}
/** The parent's answer (simulated in the demo). Acceptance opens a prefilled registration. */
export function respondOffer(offerId: string, accepted: boolean) {
  update((d) => {
    const o = d.offers.find((x) => x.id === offerId);
    if (!o) return;
    const a = app(d, o.appId)!;
    const g = primaryOf(d, a.familyId);
    const ch = child(d, a.childId)!;
    if (!accepted) {
      o.status = "declined";
      a.stage = "declined";
      log(d, { who: g.first + " " + g.last, kind: "parent", text: "Declined the place at " + centreById(o.centreId)!.name + ". Place released.", ref: a.id, centreId: o.centreId });
      return;
    }
    o.status = "accepted";
    a.stage = "registration";
    a.lastContact = DEMO_DATE;
    const fields = buildRegistrationFields(a, fam(d, a.familyId)!, g, ch, 0);
    const reg = { id: nextId(d, "REG"), appId: a.id, familyId: a.familyId, childId: ch.id, status: "sent" as const, sent: DEMO_DATE, fields, acks: {} };
    d.registrations.unshift(reg);
    d.onboarding.unshift({ appId: a.id, childId: ch.id, centreId: o.centreId, start: a.start, steps: { accepted: { at: nowIso(d), by: g.first + " " + g.last } } });
    d.comms.unshift({ id: nextId(d, "MSG"), familyId: a.familyId, channel: "Email", direction: "in", kind: "service", subject: "Re: A place for " + ch.first, body: "Yes please, we'd love the place. Thank you.", at: nowIso(d), status: "received", by: g.first + " " + g.last });
    draftComm(d, a.familyId, "TPL-06", varsFor(d, a.id)).status = "sent";
    log(d, { who: g.first + " " + g.last, kind: "parent", text: "Accepted the place at " + centreById(o.centreId)!.name + " for " + ch.first, ref: a.id, centreId: o.centreId });
    const reused = fields.filter((f) => f.source === "enquiry" || f.source === "family").length;
    log(d, { who: "Admissions Coordinator", kind: "agent", text: "Opened " + ch.first + "'s registration with " + reused + " of " + fields.length + " fields already filled from the enquiry", ref: a.id });
    addTask(d, { title: "Check registration: " + ch.first + " " + ch.last, centreId: "head", ref: a.id, assignee: "e-01", due: addDays(DEMO_DATE, 5), source: "Offer accepted" });
    runAuto(d, "AUT-3", "Registration generated for " + ch.first + " with " + reused + " fields reused", a.id);
  });
}
export function releaseOffer(offerId: string, reason = "Released by staff") {
  update((d) => {
    const o = d.offers.find((x) => x.id === offerId);
    if (!o) return;
    o.status = o.expires < DEMO_DATE ? "expired" : "released";
    const a = app(d, o.appId);
    if (a && a.stage === "offered") a.stage = "waitlist";
    log(d, { who: actor(d), kind: "team", text: "Released the held place: " + reason, ref: o.appId, centreId: o.centreId });
  });
}

/* ── registration ──────────────────────────────────────────────────────── */
export function setRegField(regId: string, key: string, value: string, by: "parent" | "staff") {
  update((d) => {
    const r = d.registrations.find((x) => x.id === regId);
    const f = r?.fields.find((x) => x.key === key);
    if (!r || !f) return;
    f.value = value;
    f.source = value ? by : "missing";
    if (r.status === "sent") r.status = "in_progress";
  });
}
export function ackPolicy(who: string, policyId: string, regId?: string) {
  update((d) => {
    const p = d.policies.find((x) => x.id === policyId);
    if (!p) return;
    d.acks = d.acks.filter((a) => !(a.who === who && a.policyId === policyId));
    d.acks.push({ policyId, who, version: p.version, at: nowIso(d) });
    if (regId) {
      const r = d.registrations.find((x) => x.id === regId);
      if (r) r.acks[policyId] = p.version;
    }
    const step = d.onboarding.find((o) => d.registrations.find((r) => r.id === regId)?.appId === o.appId);
    if (step && regId) {
      const r = d.registrations.find((x) => x.id === regId)!;
      if (regProgress(d, r).policies.every((x) => x.ok)) step.steps.policies = { at: nowIso(d), by: who.startsWith("FAM") ? "Parent" : actor(d) };
    }
    log(d, { who: who.startsWith("FAM") ? (primaryOf(d, who)?.first || "Parent") + " " + (fam(d, who)?.name || "") : empName(who) || actor(d), kind: who.startsWith("FAM") ? "parent" : "team",
      text: "Acknowledged " + p.title + " v" + p.version, ref: who });
  });
}
export function submitRegistration(regId: string, by = "Parent") {
  update((d) => {
    const r = d.registrations.find((x) => x.id === regId);
    if (!r) return;
    r.status = "submitted";
    r.submitted = DEMO_DATE;
    const ob = d.onboarding.find((o) => o.appId === r.appId);
    if (ob) ob.steps.submitted = { at: nowIso(d), by };
    log(d, { who: by === "Parent" ? (primaryOf(d, r.familyId)?.first || "") + " " + (fam(d, r.familyId)?.name || "") : by, kind: "parent", text: "Submitted the registration for " + child(d, r.childId)?.first, ref: r.appId });
  });
}

/** Approval by an authorised employee confirms the enrolment and starts onboarding everywhere it is needed. */
export function approveRegistration(regId: string): { ok: boolean; why?: string } {
  const s = getState();
  const r = s.registrations.find((x) => x.id === regId);
  if (!r) return { ok: false, why: "Not found" };
  const prog = regProgress(s, r);
  if (prog.missing.length) return { ok: false, why: "Still missing: " + prog.missing.join(", ") };
  update((d) => {
    const reg = d.registrations.find((x) => x.id === regId)!;
    const a = app(d, reg.appId)!;
    const o = d.offers.find((x) => x.appId === a.id && x.status === "accepted");
    const centreId = o?.centreId || a.centreId;
    const ses = o ? o.sessionId : sessionFor(centreId, a.service === "preschool" ? "preschool" : "afterschool", a.intake).id;
    reg.status = "approved";
    reg.approved = DEMO_DATE;
    reg.approvedBy = actor(d);
    a.stage = "enrolled";
    const ch = child(d, a.childId)!;
    ch.status = "starting";
    ch.centreId = centreId;
    // Values the parent gave flow back onto the child and family records once, here.
    const val = (k: string) => reg.fields.find((f) => f.key === k)?.value || "";
    if (val("medical")) ch.medical = val("medical") === "None" ? "" : val("medical");
    if (val("dietary")) ch.dietary = val("dietary") === "None" ? "" : val("dietary");
    ch.medicalConfirmed = DEMO_DATE;
    ch.photoConsent = val("photos") === "Yes";
    if (val("emergency")) {
      const [name, phone] = val("emergency").split(",").map((x) => x.trim());
      ch.emergency = [{ name, relation: "Emergency contact", phone: phone || "", verified: true }];
    }
    if (val("collectors")) ch.collectors = val("collectors").split(",").map((n) => ({ name: n.trim(), relation: "Authorised", phone: "", verified: true }));
    const f = fam(d, a.familyId)!;
    if (val("address")) f.address = val("address");
    if (val("eircode")) f.eircode = val("eircode");
    d.enrolments.push({ id: nextId(d, "ENR"), childId: ch.id, familyId: a.familyId, sessionId: ses, centreId, service: a.service, days: o?.days || a.days, start: a.start, status: "starting",
      weeklyFee: (o?.days || a.days).length * (a.service === "preschool" ? 18 : 26) });
    const ob = d.onboarding.find((x) => x.appId === a.id);
    if (ob) {
      ob.steps.submitted = ob.steps.submitted || { at: nowIso(d), by: "Parent" };
      ob.steps.reviewed = { at: nowIso(d), by: actor(d) };
      ob.steps.allocated = { at: nowIso(d), by: actor(d) };
      if (prog.policies.every((p) => p.ok)) ob.steps.policies = { at: nowIso(d), by: "Parent" };
    }
    const cname = ch.first + " " + ch.last;
    addTask(d, { title: "Welcome pack: " + cname, centreId: "head", ref: a.id, assignee: "e-01", due: addDays(DEMO_DATE, 2), source: "Registration approved" });
    addTask(d, { title: "Add " + ch.first + " to the register and collection group", centreId, ref: a.id, assignee: centreById(centreId)!.managerId, due: addDays(a.start, -3), source: "Registration approved" });
    addTask(d, { title: "First-day checklist: " + cname, centreId, ref: a.id, assignee: centreById(centreId)!.managerId, due: a.start, source: "Registration approved" });
    d.proposals.unshift({ id: nextId(d, "PRP"), agentId: "parentcomms", title: "Send welcome pack to the " + f.name + " family", detail: ch.first + " starts at " + centreById(centreId)!.name + " on " + fmtDate(a.start, true) + ". Drafted from the record.", kind: "comms", ref: a.id, status: "pending", created: nowIso(d) });
    log(d, { who: actor(d), kind: "team", text: "Approved registration. " + cname + " enrolled at " + centreById(centreId)!.name + " from " + fmtDate(a.start, true), ref: a.id, centreId });
    runAuto(d, "AUT-4", cname + " enrolled; capacity, starters and onboarding tasks updated", a.id);
  });
  return { ok: true };
}

/* ── onboarding ────────────────────────────────────────────────────────── */
export function completeStep(appId: string, step: OnboardStep) {
  update((d) => {
    const ob = d.onboarding.find((o) => o.appId === appId);
    if (!ob) return;
    ob.steps[step] = { at: nowIso(d), by: actor(d) };
    const label = ONBOARD_STEPS.find((x) => x[0] === step)![1];
    log(d, { who: actor(d), kind: "team", text: label + ": " + child(d, ob.childId)?.first, ref: appId, centreId: ob.centreId });
    if (step === "start") {
      const e = d.enrolments.find((x) => x.childId === ob.childId && x.status === "starting");
      if (e) e.start = ob.start;
    }
  });
}
/** Builds the welcome pack from the record. Nothing is retyped. */
export function prepareWelcome(appId: string): string {
  let id = "";
  update((d) => {
    const a = app(d, appId)!;
    const c = draftComm(d, a.familyId, "TPL-08", varsFor(d, appId));
    id = c.id;
    const ob = d.onboarding.find((o) => o.appId === appId);
    if (ob) ob.steps.welcome = { at: nowIso(d), by: actor(d) };
    log(d, { who: "Parent Communications", kind: "agent", text: "Prepared the welcome pack for " + child(d, a.childId)?.first + " from the record", ref: appId });
  });
  return id;
}
export function prepareReminder(appId: string): string {
  let id = "";
  update((d) => {
    const a = app(d, appId)!;
    const c = draftComm(d, a.familyId, "TPL-09", varsFor(d, appId), { status: "scheduled", at: addDays(a.start, -3) + "T09:00" });
    id = c.id;
    log(d, { who: actor(d), kind: "team", text: "Scheduled a start-date reminder for " + fmtDate(addDays(a.start, -3), true) + " (simulated)", ref: appId });
  });
  return id;
}

/* ── proposals from agents ─────────────────────────────────────────────── */
export function decideProposal(id: string, approve: boolean) {
  const p = getState().proposals.find((x) => x.id === id);
  if (!p) return;
  if (approve && p.kind === "comms" && p.ref) {
    const cid = prepareWelcome(p.ref);
    sendComm(cid);
  }
  update((d) => {
    const x = d.proposals.find((y) => y.id === id)!;
    x.status = approve ? "approved" : "declined";
    log(d, { who: actor(d), kind: "team", text: (approve ? "Approved: " : "Declined: ") + x.title, ref: x.ref });
  });
}

/* ── tasks ─────────────────────────────────────────────────────────────── */
export function toggleTask(id: string) {
  update((d) => {
    const t = d.tasks.find((x) => x.id === id);
    if (!t) return;
    t.done = !t.done;
    log(d, { who: actor(d), kind: "team", text: (t.done ? "Completed: " : "Reopened: ") + t.title, ref: t.ref });
  });
}
export function newTask(title: string, centreId: Task["centreId"] = "head", ref?: string) {
  update((d) => addTask(d, { title, centreId, ref, assignee: "e-01", due: addDays(DEMO_DATE, 3), source: actor(d) }));
}

/* ── attendance (staff confirm every event; nothing is inferred) ───────── */
export function checkIn(childId: string) {
  update((d) => {
    let a = d.attendance.find((x) => x.childId === childId && x.date === DEMO_DATE);
    if (!a) d.attendance.push((a = { childId, date: DEMO_DATE, state: "expected" }));
    a.state = "in";
    a.inAt = nowIso(d).slice(11, 16);
    a.by = actor(d);
    log(d, { who: actor(d), kind: "team", text: "Checked in " + d.children.find((c) => c.id === childId)?.first, ref: childId, centreId: d.children.find((c) => c.id === childId)?.centreId });
  });
}
export function checkOut(childId: string, collector: string) {
  update((d) => {
    const a = d.attendance.find((x) => x.childId === childId && x.date === DEMO_DATE);
    if (!a) return;
    a.state = "out";
    a.outAt = nowIso(d).slice(11, 16);
    a.collector = collector;
    a.by = actor(d);
    log(d, { who: actor(d), kind: "team", text: "Checked out " + d.children.find((c) => c.id === childId)?.first + " to " + collector, ref: childId, centreId: d.children.find((c) => c.id === childId)?.centreId });
  });
}
export function markAbsent(childId: string, reason: string) {
  update((d) => {
    let a = d.attendance.find((x) => x.childId === childId && x.date === DEMO_DATE);
    if (!a) d.attendance.push((a = { childId, date: DEMO_DATE, state: "expected" }));
    a.state = "absent";
    a.reason = reason;
    a.by = actor(d);
    d.collections.filter((c) => c.childId === childId && c.date === DEMO_DATE && c.state === "expected").forEach((c) => (c.state = "absent_notified"));
    log(d, { who: actor(d), kind: "team", text: "Marked " + d.children.find((c) => c.id === childId)?.first + " absent: " + reason, ref: childId, centreId: d.children.find((c) => c.id === childId)?.centreId });
  });
}

/* ── staffing ──────────────────────────────────────────────────────────── */
export function recordAbsence(shiftId: string, reason: string) {
  update((d) => {
    const sh = d.shifts.find((x) => x.id === shiftId);
    if (!sh) return;
    sh.status = "absent";
    d.leave.unshift({ id: nextId(d, "LV"), empId: sh.empId, from: sh.date, to: sh.date, kind: "Sick leave", status: "approved", note: reason });
    const cov = coverage(d, sh.centreId, sh.date);
    log(d, { who: actor(d), kind: "team", text: "Recorded an absence for " + empName(sh.empId) + " on " + fmtDate(sh.date, true), ref: sh.empId, centreId: sh.centreId });
    if (cov.short) {
      const worst = cov.gaps[0];
      log(d, { who: "Workforce Coordinator", kind: "exception", text: centreById(sh.centreId)!.name + " " + fmtDate(sh.date, true) + ": " + worst.staff + " staff for " + worst.children + " children from " + worst.t + ", configured rule needs " + worst.required, ref: sh.id, centreId: sh.centreId });
      d.proposals.unshift({ id: nextId(d, "PRP"), agentId: "workforce", title: "Cover " + centreById(sh.centreId)!.name + " on " + fmtDate(sh.date, true), detail: "Coverage drops below the configured rule " + cov.window + ". Review cover options.", kind: "cover", ref: sh.id, status: "pending", created: nowIso(d) });
    }
    runAuto(d, "AUT-6", "Coverage recalculated for " + centreById(sh.centreId)!.name + (cov.short ? ": below the configured rule" : ": still covered"), sh.id);
  });
}
/** Only a manager's confirmation moves someone. The warning clears when coverage is restored. */
export function assignCover(centreId: CentreId, date: string, empId: string, start = "13:30", end = "18:00") {
  update((d) => {
    const absentShift = d.shifts.find((x) => x.centreId === centreId && x.date === date && x.status === "absent");
    d.shifts.push({ id: nextId(d, "SH"), empId, centreId, date, start, end, breakMins: 20, status: "cover", coverFor: absentShift?.empId });
    const cov = coverage(d, centreId, date);
    log(d, { who: actor(d), kind: "team", text: "Confirmed " + empName(empId) + " as cover at " + centreById(centreId)!.name + " on " + fmtDate(date, true), ref: empId, centreId });
    if (!cov.short) {
      d.proposals.filter((p) => p.kind === "cover" && p.status === "pending").forEach((p) => (p.status = "approved"));
      d.tasks.filter((t) => t.title.startsWith("Find cover for " + centreById(centreId)!.name)).forEach((t) => (t.done = true));
      log(d, { who: "Workforce Coordinator", kind: "agent", text: centreById(centreId)!.name + " " + fmtDate(date, true) + " is back within the configured staffing rule", centreId });
    }
  });
}
export function decideLeave(id: string, approve: boolean) {
  update((d) => {
    const l = d.leave.find((x) => x.id === id);
    if (!l) return;
    l.status = approve ? "approved" : "declined";
    if (approve) d.shifts.filter((s) => s.empId === l.empId && s.date >= l.from && s.date <= l.to).forEach((s) => (s.status = "absent"));
    log(d, { who: actor(d), kind: "team", text: (approve ? "Approved " : "Declined ") + l.kind.toLowerCase() + " for " + empName(l.empId), ref: l.empId });
  });
}

/* ── records ───────────────────────────────────────────────────────────── */
/** Merge two family records after a person has chosen each conflicting value. Both histories are kept. */
export function mergeFamilies(dupId: string, keepId: string, choices: Record<string, string>) {
  update((d) => {
    const dup = d.duplicates.find((x) => x.id === dupId);
    if (!dup) return;
    const goneId = dup.a === keepId ? dup.b : dup.a;
    const keep = fam(d, keepId)!;
    const gone = fam(d, goneId)!;
    Object.entries(choices).forEach(([k, v]) => {
      if (k === "name") keep.name = v;
      if (k === "address") keep.address = v;
      if (k === "phone") {
        const g = primaryOf(d, keepId);
        if (g) g.phone = v;
      }
    });
    d.children.filter((c) => c.familyId === goneId).forEach((c) => {
      c.familyId = keepId;
      c.last = keep.name;
    });
    d.applications.filter((a) => a.familyId === goneId).forEach((a) => {
      a.familyId = keepId;
      a.guardianId = primaryOf(d, keepId)?.id || a.guardianId;
      a.sibling = true;
    });
    d.comms.filter((c) => c.familyId === goneId).forEach((c) => (c.familyId = keepId));
    d.guardians = d.guardians.filter((g) => g.familyId !== goneId);
    gone.tags = ["Merged into " + keepId];
    keep.tags = Array.from(new Set(keep.tags.concat(["Merged from " + goneId])));
    dup.status = "merged";
    dup.resolvedBy = actor(d);
    d.proposals.filter((p) => p.ref === dupId).forEach((p) => (p.status = "approved"));
    log(d, { who: actor(d), kind: "team", text: "Merged " + goneId + " into " + keepId + " (" + Object.keys(choices).length + " fields chosen). Audit trail kept on both.", ref: keepId });
  });
}
export function dismissDuplicate(dupId: string) {
  update((d) => {
    const dup = d.duplicates.find((x) => x.id === dupId);
    if (!dup) return;
    dup.status = "dismissed";
    dup.resolvedBy = actor(d);
    d.proposals.filter((p) => p.ref === dupId).forEach((p) => (p.status = "declined"));
    log(d, { who: actor(d), kind: "team", text: "Marked " + dup.a + " and " + dup.b + " as different families", ref: dupId });
  });
}

/* ── agents and automations ────────────────────────────────────────────── */
export function pauseAgent(id: string, paused: boolean) {
  update((d) => {
    const a = d.agents.find((x) => x.id === id);
    if (a) a.paused = paused;
    log(d, { who: actor(d), kind: "team", text: (paused ? "Paused " : "Resumed ") + (a?.name || id) });
  });
}
export function setInstructions(id: string, text: string) {
  update((d) => {
    const a = d.agents.find((x) => x.id === id);
    if (a) a.instructions = text;
    log(d, { who: actor(d), kind: "team", text: "Updated instructions for " + (a?.name || id) });
  });
}
export function toggleAutomation(id: string) {
  update((d) => {
    const a = d.automations.find((x) => x.id === id);
    if (!a) return;
    a.enabled = !a.enabled;
    log(d, { who: actor(d), kind: "team", text: (a.enabled ? "Enabled " : "Paused ") + "automation: " + a.name });
  });
}
export function simulateAutomation(id: string) {
  update((d) => {
    const a = d.automations.find((x) => x.id === id);
    if (!a) return;
    a.runs.unshift({ at: nowIso(d), result: "Test run: " + a.steps.length + " steps checked, approvals held for a person, nothing sent", ok: true });
    log(d, { who: actor(d), kind: "system", text: "Test-ran automation: " + a.name });
  });
}

export const daysUntil = (iso: string) => daysBetween(DEMO_DATE, iso);
export { centrePlaces };
export type { Role };
