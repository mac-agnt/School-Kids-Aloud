/* Marketing actions. Every send is simulated: messages are written to the
   family's record and nothing leaves the demo. Marketing never reaches a
   family without consent, and nothing sends without a person approving it. */
import { DEMO_DATE, addDays } from "../seed";
import { actor, getState, log, nextId, toast, update, type SkaState } from "../store";
import { draftComm, sendComm, varsFor } from "../actions";
import { STORY_CLASSES, STORY_DRAFT, STORY_ID, storyAudience } from "./perf";
import type { Campaign } from "../types";

const consentOk = (d: SkaState, familyId: string) => {
  const f = d.families.find((x) => x.id === familyId);
  return !!f && f.marketingConsent && !f.suppressed;
};

function upsertStory(d: SkaState, patch: Partial<Campaign>) {
  let c = d.campaigns.find((x) => x.id === STORY_ID);
  if (!c) {
    c = {
      id: STORY_ID, name: STORY_DRAFT.name, status: "draft", channel: STORY_DRAFT.channel,
      audience: "Current families at Castleknock and Luttrellstown, 1st to 4th class, with consent", audienceIds: [], start: "2026-12-17",
      owner: STORY_DRAFT.owner, brief: STORY_DRAFT.brief,
    };
    d.campaigns.push(c);
  }
  Object.assign(c, patch);
  return c;
}

/** A role that cannot approve sends the agent's draft to Jade. */
export function sendStoryForApproval(excludeOverdue: boolean) {
  update((d) => {
    upsertStory(d, { status: "awaiting", audience: audienceText(excludeOverdue) });
    log(d, { who: actor(d), kind: "team", text: "Sent the Summer Camps early-booking campaign to Jade Singh for approval" });
  });
  toast("Sent to Jade for approval");
}

const audienceText = (excludeOverdue: boolean) =>
  "Current families at Castleknock and Luttrellstown, 1st to 4th class, with consent" + (excludeOverdue ? ", excluding overdue accounts" : "");

/** Jade approves: the audience is fixed at this moment and the send is scheduled. */
export function approveStory(excludeOverdue: boolean): boolean {
  const s = getState();
  if (s.role !== "executive") {
    toast("Only Jade can approve a campaign send", "warn");
    return false;
  }
  update((d) => {
    const aud = storyAudience(d, excludeOverdue);
    upsertStory(d, { status: "scheduled", audienceIds: aud.included, audience: audienceText(excludeOverdue) });
    log(d, { who: actor(d), kind: "team", text: "Approved the Summer Camps early-booking campaign: " + aud.included.length + " families, " + STORY_DRAFT.window + " (simulated)" });
  });
  toast("Approved and scheduled for " + STORY_DRAFT.window + ". Simulated, nothing leaves the demo.");
  return true;
}

export function requestStoryChanges(note: string) {
  update((d) => {
    upsertStory(d, { status: "draft" });
    log(d, { who: actor(d), kind: "team", text: "Asked the Marketing Agent to change the summer camps campaign" + (note ? ": " + note : "") });
  });
  toast("Sent back to the Marketing Agent with your note", "info");
}

/** Runs the scheduled send now. Writes one message per family; any family without consent is held. */
export function sendStoryNow() {
  let sent = 0, held = 0;
  update((d) => {
    const c = d.campaigns.find((x) => x.id === STORY_ID);
    if (!c || c.status !== "scheduled") return;
    for (const fid of c.audienceIds) {
      const kid = d.children.find((k) => k.familyId === fid && STORY_CLASSES.includes(k.cls));
      const vars = { ...varsFor(d, undefined, fid), child: kid?.first || "your child", camp: "Summer Camp 2027", centre: kid?.centreId === "luttrellstown" ? "Luttrellstown" : "Castleknock" };
      const m = draftComm(d, fid, STORY_DRAFT.templateId, vars, { campaignId: STORY_ID, kind: "marketing", by: "Marketing Agent" });
      if (consentOk(d, fid)) {
        m.status = "sent";
        sent++;
      } else {
        held++;
        log(d, { who: "Pulse", kind: "exception", text: "Held a campaign email: this family has not consented to marketing", ref: fid });
      }
    }
    c.status = "live";
    log(d, { who: actor(d), kind: "team", text: "Sent the Summer Camps early-booking campaign to " + sent + " families (simulated)" + (held ? ", " + held + " held" : "") });
  });
  toast("Sent to " + sent + " families. Simulated, nothing leaves the demo." + (held ? " " + held + " held for consent." : ""));
}

/* ── campaigns ─────────────────────────────────────────────────────────── */
export function setCampaignStatus(id: string, status: Campaign["status"]) {
  update((d) => {
    const c = d.campaigns.find((x) => x.id === id);
    if (!c) return;
    c.status = status;
    log(d, { who: actor(d), kind: "team", text: "Set " + c.name + " to " + status });
  });
  toast("Campaign updated");
}

/** A draft campaign for a saved audience. Only families with consent are kept on it. */
export function draftCampaignFor(name: string, rule: string, ids: string[]) {
  let id = "";
  update((d) => {
    id = nextId(d, "CMP");
    const keep = ids.filter((f) => consentOk(d, f));
    d.campaigns.push({ id, name: "Draft: " + name, status: "draft", channel: "Email", audience: rule + ", with consent", audienceIds: keep, start: addDays(DEMO_DATE, 7), owner: "e-01", brief: "Started from the saved audience " + name + "." });
    log(d, { who: actor(d), kind: "team", text: "Started a draft campaign for " + name + " (" + keep.length + " families with consent)", ref: id });
  });
  toast("Draft campaign started. It needs Jade's approval before anything sends.");
  return id;
}

export function exportAudience(name: string, count: number) {
  update((d) => log(d, { who: actor(d), kind: "team", text: "Prepared a list of " + count + " families from " + name + " (simulated export, no file leaves the demo)" }));
  toast("List prepared for " + count + " families (simulated)", "info");
}

/* ── templates and messages ────────────────────────────────────────────── */
export function saveTemplate(id: string, subject: string, body: string) {
  update((d) => {
    const t = d.templates.find((x) => x.id === id);
    if (!t) return;
    t.subject = subject;
    t.body = body;
    log(d, { who: actor(d), kind: "team", text: "Edited template " + t.name, ref: id });
  });
  toast("Template saved");
}

export function draftFromTemplate(templateId: string, familyId: string, extra: Record<string, string>) {
  update((d) => {
    const m = draftComm(d, familyId, templateId, { ...varsFor(d, undefined, familyId), ...extra });
    log(d, { who: actor(d), kind: "team", text: "Drafted “" + m.subject + "”", ref: familyId });
  });
  toast("Draft saved to the family's messages");
}

export function sendDraft(commId: string) {
  const before = getState().comms.find((c) => c.id === commId)?.status;
  sendComm(commId);
  const after = getState().comms.find((c) => c.id === commId)?.status;
  if (before === "draft" && after === "draft") toast("Held: this family has not consented to marketing", "warn");
  else toast("Sent. Simulated, nothing leaves the demo.");
}

export function discardDraft(commId: string) {
  update((d) => {
    const i = d.comms.findIndex((c) => c.id === commId && c.status === "draft");
    if (i < 0) return;
    const [c] = d.comms.splice(i, 1);
    log(d, { who: actor(d), kind: "team", text: "Discarded the draft “" + c.subject + "”", ref: c.familyId });
  });
  toast("Draft discarded", "info");
}

