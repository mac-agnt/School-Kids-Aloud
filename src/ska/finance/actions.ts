/* Finance actions. Payments are recorded by a person; reminders are drafted
   and only sent when someone approves them. No automatic penalties. */
import { DEMO_DATE, addDays } from "../seed";
import { actor, can, getState, log, nextId, nowIso, toast, update, type SkaState } from "../store";
import { draftComm, sendComm, varsFor } from "../actions";
import { eur, familyLabel } from "../derive";
import { accountOf } from "./money";
import type { Funding } from "../types";

const guard = () => {
  if (!can("finance", getState().role)) {
    toast("Finance actions are limited to Finance and the Executive", "warn");
    return false;
  }
  return true;
};

export function recordPayment(familyId: string, amount: number, method: string) {
  if (!guard() || !(amount > 0)) return;
  update((d) => {
    const last = d.fees.filter((f) => f.familyId === familyId).pop();
    d.fees.push({ id: nextId(d, "FEE"), familyId, date: DEMO_DATE, kind: "Payment", amount: -Math.round(amount * 100) / 100, ref: method + ", recorded by " + actor(d), centreId: last?.centreId });
    log(d, { who: actor(d), kind: "team", text: "Recorded a " + method.toLowerCase() + " payment of " + eur(amount) + " from " + familyLabel(d, familyId), ref: familyId });
  });
  toast("Payment of " + eur(amount) + " recorded");
}

function statementVars(d: SkaState, familyId: string): Record<string, string> {
  return { ...varsFor(d, undefined, familyId), month: "December", balance: eur(accountOf(d, familyId).balance) };
}

/** A statement is a service message, sent at once (simulated). */
export function sendStatement(familyId: string) {
  if (!guard()) return;
  let id = "";
  update((d) => {
    id = draftComm(d, familyId, "TPL-13", statementVars(d, familyId), { by: actor(d) }).id;
  });
  sendComm(id);
  toast("Statement sent. Simulated, nothing leaves the demo.");
}

/** Drafts a polite reminder. It waits for a person to approve it. */
export function draftReminder(familyId: string, step: number) {
  if (!guard()) return;
  update((d) => {
    const a = accountOf(d, familyId);
    const v = statementVars(d, familyId);
    const body = step === 1
      ? `Hi ${v.parent},\n\nA friendly note that ${eur(a.overdue)} on your School Kids Aloud account is now past its due date. If you have already paid, thank you and please ignore this.\n\nIf it would help to spread the payments, reply and we will set up a plan.\n\nSchool Kids Aloud`
      : `Hi ${v.parent},\n\nWe wrote last week about ${eur(a.overdue)} on your account. Could you let us know when you expect to pay, or reply if a payment plan would help? Your centre manager is happy to talk it through.\n\nSchool Kids Aloud`;
    d.comms.unshift({ id: nextId(d, "MSG"), familyId, channel: "Email", direction: "out", kind: "service", subject: step === 1 ? "A note about your account" : "Following up on your account",
      body, at: nowIso(d), status: "draft", by: "Finance Assistant", templateId: "TPL-13" });
    log(d, { who: actor(d), kind: "team", text: "Drafted reminder " + step + " for " + familyLabel(d, familyId) + " (" + eur(a.overdue) + " overdue). Waiting for approval to send.", ref: familyId });
  });
  toast("Reminder drafted. Approve it to send.", "info");
}

export function approveReminder(commId: string) {
  if (!guard()) return;
  sendComm(commId);
  update((d) => {
    const c = d.comms.find((x) => x.id === commId);
    if (c) log(d, { who: actor(d), kind: "team", text: "Approved and sent “" + c.subject + "” (simulated)", ref: c.familyId });
  });
  toast("Reminder sent. Simulated, nothing leaves the demo.");
}

export function offerPaymentPlan(familyId: string, weeks: number) {
  if (!guard()) return;
  update((d) => {
    const f = d.families.find((x) => x.id === familyId);
    if (!f) return;
    const a = accountOf(d, familyId);
    const tag = "Payment plan: " + weeks + " weeks";
    f.tags = f.tags.filter((t) => !t.startsWith("Payment plan")).concat(tag);
    d.tasks.unshift({ id: nextId(d, "TSK"), title: "Confirm payment plan with the " + f.name + " family (" + eur(a.overdue / weeks) + " a week for " + weeks + " weeks)", centreId: "head", ref: familyId, assignee: "e-03", due: addDays(DEMO_DATE, 3), source: "Finance", done: false });
    log(d, { who: actor(d), kind: "team", text: "Proposed a " + weeks + "-week payment plan to " + familyLabel(d, familyId), ref: familyId });
  });
  toast("Payment plan proposed and a task added to confirm it");
}

const FUND_TEXT: Record<Funding["status"], string> = { active: "active", "awaiting CHICK": "awaiting CHICK", expiring: "expiring", reconcile: "to reconcile" };
export function setFundingStatus(id: string, status: Funding["status"], why: string) {
  if (!guard()) return;
  update((d) => {
    const f = d.funding.find((x) => x.id === id);
    if (!f) return;
    f.status = status;
    if (status === "active" && f.expires < addDays(DEMO_DATE, 30)) f.expires = addDays(f.expires, 365);
    log(d, { who: actor(d), kind: "team", text: why + ": " + f.scheme + " for " + familyLabel(d, f.familyId) + " is now " + FUND_TEXT[status], ref: f.familyId });
  });
  toast("Funding record updated");
}

export function remindFunding(id: string) {
  if (!guard()) return;
  let cid = "";
  update((d) => {
    const f = d.funding.find((x) => x.id === id);
    if (!f) return;
    const c = draftComm(d, f.familyId, "TPL-14", { ...varsFor(d, undefined, f.familyId), notice: "Your " + f.scheme + " award on file ends on " + f.expires.split("-").reverse().join("/") + ". Please renew it so the subsidy keeps coming off your fees." }, { by: actor(d) });
    cid = c.id;
  });
  if (cid) sendComm(cid);
  toast("Renewal reminder sent. Simulated, nothing leaves the demo.");
}
