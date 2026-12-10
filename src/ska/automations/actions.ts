/* Editing automations. Every change is written to the shared store and the
   audit log; a test run walks the steps against a real demo record and
   holds every approval step for a person. Nothing is sent. */
import { DEMO_DATE } from "../seed";
import { actor, log, nowIso, toast, update, type SkaState } from "../store";
import { childName, familyLabel } from "../derive";
import type { Automation } from "../types";

export type AutoX = Automation & { approver?: string; edited?: string };

export const TRIGGERS = [
  "New enquiry received (website form, Jotform, email or phone)",
  "A session place becomes available",
  "Parent accepts a place offer",
  "An authorised employee approves a completed registration",
  "14 days before a child's start date",
  "A staff absence is recorded",
  "A new policy version is approved",
  "An existing family requests a camp booking",
  "A payment is 14 days overdue",
  "A training certificate is 30 days from expiry",
];
export const APPROVERS = ["Jade Singh", "Megan Doherty (Admissions)", "Centre manager", "Sinéad Keogh (HR)", "Paul Rafferty (Finance)", "No approval step"];

function edit(id: string, what: string, fn: (a: AutoX) => void) {
  update((d) => {
    const a = d.automations.find((x) => x.id === id) as AutoX | undefined;
    if (!a) return;
    fn(a);
    a.edited = nowIso(d);
    log(d, { who: actor(d), kind: "team", text: what + " in automation: " + a.name, ref: id });
  });
}
export const setTrigger = (id: string, t: string) => edit(id, "Changed the trigger", (a) => (a.trigger = t));
export const addCondition = (id: string, text: string) => edit(id, "Added a condition", (a) => a.conditions.push(text));
export const removeCondition = (id: string, i: number) => edit(id, "Removed a condition", (a) => a.conditions.splice(i, 1));
export const addAction = (id: string, text: string) =>
  edit(id, "Added an action", (a) => {
    const at = a.steps.findIndex((s) => s.kind === "approval");
    a.steps.splice(at === -1 ? a.steps.length : at, 0, { kind: "action", text });
  });
export const removeStep = (id: string, i: number) => edit(id, "Removed a step", (a) => a.steps.splice(i, 1));
export function setApprover(id: string, who: string) {
  edit(id, "Set the approval step to " + who, (a) => {
    a.approver = who;
    const i = a.steps.findIndex((s) => s.kind === "approval");
    if (who === "No approval step") {
      if (i > -1) a.steps.splice(i, 1);
      return;
    }
    const text = who + " approves before anything is sent";
    if (i > -1) a.steps[i] = { kind: "approval", text };
    else a.steps.push({ kind: "approval", text });
  });
}
export function approverOf(a: AutoX): string {
  if (a.approver) return a.approver;
  const st = a.steps.find((s) => s.kind === "approval");
  if (!st) return "No approval step";
  if (/manager/i.test(st.text)) return "Centre manager";
  return "Megan Doherty (Admissions)";
}
export function setEnabled(id: string, on: boolean) {
  edit(id, on ? "Enabled" : "Paused", (a) => (a.enabled = on));
  toast((on ? "Enabled" : "Paused") + " the automation", on ? "ok" : "info");
}

/** The record a test run walks through, chosen from the live demo data. */
export function sampleFor(s: SkaState, a: Automation): { ref?: string; label: string } {
  const by = (stage: string) => s.applications.find((x) => x.stage === stage);
  const pick = (ap?: { id: string; childId: string }) => (ap ? { ref: ap.id, label: childName(s, ap.childId) + " (" + ap.id + ")" } : { label: "a sample record" });
  switch (a.id) {
    case "AUT-1": return pick(by("new"));
    case "AUT-2": return pick(by("waitlist"));
    case "AUT-3": return pick(by("offered") || by("registration"));
    case "AUT-4": return pick(by("registration"));
    case "AUT-5": {
      const e = s.enrolments.find((x) => x.status === "starting");
      return e ? { ref: e.childId, label: childName(s, e.childId) + ", starts " + e.start } : { label: "a starter" };
    }
    case "AUT-6": return { ref: "LV-01", label: "Ciarán Doyle's sick leave (LV-01)" };
    case "AUT-7": return { ref: "POL-02", label: "Collection Policy v4" };
    case "AUT-8": {
      const f = s.families.find((x) => x.name === "Brennan");
      return f ? { ref: f.id, label: familyLabel(s, f.id) } : { label: "an existing family" };
    }
    default: return { label: "a sample record" };
  }
}
export type RunLine = { kind: "action" | "approval" | "condition"; text: string; out: string };
export function dryRun(s: SkaState, a: Automation): RunLine[] {
  const sample = sampleFor(s, a);
  return a.steps.map((st) => ({
    kind: st.kind,
    text: st.text,
    out:
      st.kind === "approval"
        ? "Held for a person. Nothing goes further until they approve."
        : st.kind === "condition"
          ? "Checked against " + sample.label + ": passes"
          : /prepare|draft|email|notification|reminder|pack/i.test(st.text)
            ? "Draft prepared for " + sample.label + ". Not sent"
            : "Done for " + sample.label,
  }));
}
export function testRun(id: string, s: SkaState): RunLine[] {
  const a = s.automations.find((x) => x.id === id);
  if (!a) return [];
  const lines = dryRun(s, a);
  const sample = sampleFor(s, a);
  const held = lines.filter((l) => l.kind === "approval").length;
  update((d) => {
    const x = d.automations.find((y) => y.id === id);
    if (!x) return;
    x.runs.unshift({ at: nowIso(d), ok: true, ref: sample.ref, result: "Test run on " + sample.label + ": " + lines.length + " steps checked" + (held ? ", " + held + " held for approval" : "") + ", nothing sent" });
    log(d, { who: actor(d), kind: "system", text: "Test-ran automation " + x.name + " on " + sample.label, ref: sample.ref });
  });
  toast("Test run finished. Nothing was sent.");
  return lines;
}
export const runsThisWeek = (a: Automation) => a.runs.filter((r) => r.at.slice(0, 10) >= "2026-12-14" && r.at.slice(0, 10) <= DEMO_DATE).length;
