/* What a parent can do from the portal (a proposed extension). Each action
   writes to the same records staff use and leaves an audit line. Nothing is
   sent or charged for real: messages and payments are simulated. */
import { CAMPS, DEMO_DATE, fmtDate } from "../seed";
import { getState, log, nextId, nowIso, toast, update } from "../store";
import { child, primaryOf } from "../derive";
import type { CampBooking } from "../types";

const parentName = (familyId: string) => {
  const s = getState();
  const g = primaryOf(s, familyId);
  return g ? g.first + " " + g.last : "Parent";
};

/** Places left in a camp week: capacity less confirmed bookings. */
export function campLeft(campId: string) {
  const s = getState();
  const camp = CAMPS.find((c) => c.id === campId);
  if (!camp) return 0;
  return Math.max(0, camp.capacity - s.campBookings.filter((b) => b.campId === campId && b.status === "confirmed").length);
}

/** Story 5: an existing family books Summer camp weeks. Details already on file are reused;
 *  each week is confirmed when a place is free, otherwise it joins that week's waiting list. */
export function bookCamp(familyId: string, childId: string, campIds: string[], tshirt: string) {
  const who = parentName(familyId);
  let confirmed = 0, waiting = 0;
  update((d) => {
    const kid = child(d, childId);
    const made: CampBooking[] = [];
    campIds.forEach((id) => {
      const camp = CAMPS.find((c) => c.id === id);
      if (!camp || d.campBookings.some((b) => b.campId === id && b.childId === childId)) return;
      const left = camp.capacity - d.campBookings.filter((b) => b.campId === id && b.status === "confirmed").length;
      const status: CampBooking["status"] = left > 0 ? "confirmed" : "waitlist";
      const b: CampBooking = { id: nextId(d, "CB"), campId: id, familyId, childId, status, paid: false, created: DEMO_DATE,
        details: { source: "Parent portal", "T-shirt": tshirt, "Booked by": who, "Details reused": "Child, contacts, collectors, medical on file" } };
      d.campBookings.push(b);
      made.push(b);
      if (status === "confirmed") {
        confirmed++;
        d.fees.push({ id: nextId(d, "FEE"), familyId, date: DEMO_DATE, kind: "Camp", amount: camp.price, ref: camp.title, centreId: camp.centreId });
      } else waiting++;
    });
    if (!made.length) return;
    const weeks = made.map((b) => CAMPS.find((c) => c.id === b.campId)!.title.replace("Summer Camp 2027, ", "")).join(", ");
    d.comms.unshift({ id: nextId(d, "MSG"), familyId, channel: "Email", direction: "out", kind: "service", templateId: "TPL-12",
      subject: `${kid?.first || "Your child"} is booked for Summer Camp 2027`,
      body: `Hi ${primaryOf(d, familyId)?.first || "there"},\n\n${kid?.first} is booked for Summer Camp 2027 (${weeks}).${waiting ? ` ${waiting} week${waiting > 1 ? "s are" : " is"} on the waiting list and we will be in touch if a place opens.` : ""} We already have ${kid?.first}'s details, so there is nothing else to fill in.\n\nSchool Kids Aloud`,
      at: nowIso(d), status: "sent", by: "Parent Communications agent" });
    const aut = d.automations.find((a) => a.id === "AUT-8");
    if (aut && aut.enabled) aut.runs.unshift({ at: nowIso(d), result: `${kid?.first} ${kid?.last}: ${confirmed} week${confirmed === 1 ? "" : "s"} confirmed${waiting ? `, ${waiting} waiting` : ""}, details reused from the record`, ok: true, ref: familyId });
    log(d, { who, kind: "parent", text: `Booked ${kid?.first} for Summer Camp 2027 from the parent portal: ${weeks}`, ref: familyId });
    log(d, { who: "Parent Communications", kind: "agent", text: `Sent the camp confirmation to ${who} (simulated)`, ref: familyId });
  });
  if (confirmed || waiting) toast(`${confirmed} week${confirmed === 1 ? "" : "s"} booked${waiting ? `, ${waiting} on the waiting list` : ""}. Confirmation sent (simulated).`);
  return { confirmed, waiting };
}

/** The parent confirms the medical details on file are still right. */
export function confirmMedical(childId: string) {
  update((d) => {
    const c = child(d, childId);
    if (!c) return;
    c.medicalConfirmed = DEMO_DATE;
    log(d, { who: parentName(c.familyId), kind: "parent", text: `Confirmed ${c.first}'s health details are still correct`, ref: childId });
  });
}

/** A new person to collect: added unverified until centre staff check ID and the password. */
export function addCollector(childIds: string[], name: string, relation: string, phone: string) {
  const s = getState();
  const fid = child(s, childIds[0])?.familyId || "";
  update((d) => {
    childIds.forEach((id) => {
      const c = child(d, id);
      if (c && !c.collectors.some((x) => x.name.toLowerCase() === name.toLowerCase())) c.collectors.push({ name, relation, phone, verified: false });
    });
    const centreId = child(d, childIds[0])?.centreId;
    d.tasks.unshift({ id: nextId(d, "TSK"), title: `Verify new collector ${name} for the ${d.families.find((f) => f.id === fid)?.name} family`, centreId: centreId || "head", ref: fid,
      assignee: "e-16", due: DEMO_DATE, source: "Parent portal", done: false });
    log(d, { who: parentName(fid), kind: "parent", text: `Added ${name} (${relation}) as a collector. Not able to collect until staff verify them.`, ref: fid });
  });
  toast(`${name} added. Staff will verify them before they can collect.`);
}

/** A message to the centre (simulated: it lands in the family's record, nothing leaves the browser). */
export function sendParentMessage(familyId: string, subject: string, body: string) {
  update((d) => {
    d.comms.unshift({ id: nextId(d, "MSG"), familyId, channel: "Portal", direction: "in", kind: "service", subject, body, at: nowIso(d), status: "received", by: parentName(familyId) });
    log(d, { who: parentName(familyId), kind: "parent", text: `Sent a message from the portal: ${subject}`, ref: familyId });
  });
  toast("Message sent to the centre (simulated).");
}

/** Absence notice from the parent. Staff still mark the register; this only tells them. */
export function notifyAbsence(familyId: string, childId: string, reason: string) {
  update((d) => {
    const c = child(d, childId);
    d.comms.unshift({ id: nextId(d, "MSG"), familyId, channel: "Portal", direction: "in", kind: "service", subject: `Absence: ${c?.first}`, body: `${c?.first} will not be in today. ${reason}`, at: nowIso(d), status: "received", by: parentName(familyId) });
    log(d, { who: parentName(familyId), kind: "parent", text: `Told the centre ${c?.first} is off today (${reason}). Staff confirm it on the register.`, ref: childId, centreId: c?.centreId });
  });
  toast("The centre has your message. Staff will update the register.");
}

export function requestStatement(familyId: string) {
  update((d) => log(d, { who: parentName(familyId), kind: "parent", text: "Asked for a statement from the portal", ref: familyId }));
  toast("Statement requested. Finance will email it (simulated).");
}

export const portalDate = (iso: string) => fmtDate(iso, true);
