/* Helios answers for School Kids Aloud. Simulated: each answer is computed
   from the demo records at the moment you ask, so it always agrees with the
   screens, and it links to the records it used. Nothing here decides
   anything; answers end in an action a person takes. */
import { getState } from "./store";
import {
  ackGaps, awaitingFollowUp, balanceOf, centreName, centrePlaces, child, coverOptions, emp, empName, eur, fam, funnel, groupPlaces, matchReasons, outstanding,
  regProgress, staffingExceptions, starters, trainingFlags, waitlist,
} from "./derive";
import { goDashboard, goRecords, goTab, openRecord } from "./bridge";
import { CENTRES, DEMO_DATE, WEEK, addDays, fmtDate } from "./seed";
export { openRecord };

export interface SkaAnswer {
  tool: string;
  effect: "read";
  text: string;
  cols?: string[];
  rows?: string[][];
  actions?: [string, number, () => void][];
  links?: { id: string; label: string }[];
}

const nameOf = (id: string) => {
  const s = getState();
  const c = child(s, id);
  return c ? c.first + " " + c.last : id;
};
const plural = (n: number, one: string, many = one + "s") => n + " " + (n === 1 ? one : many);

/** Example questions shown on Home. */
export const SKA_SUGGESTIONS = [
  "Which centres have places for January?",
  "Who is next on the Broombridge waiting list?",
  "Are we short of staff anywhere this week?",
  "Which registrations are still incomplete?",
  "Who starts next week?",
  "Which families haven't acknowledged the new collection policy?",
  "How much is overdue and who owes it?",
];

export function skaAnswer(q: string): SkaAnswer | null {
  const s = getState();
  const t = q.toLowerCase();

  // 1. Places
  if (/place|capacity|availab|space|vacanc|room for/.test(t) && !/waiting|next on/.test(t)) {
    const g = groupPlaces(s);
    const rows = CENTRES.map((c) => {
      const p = centrePlaces(s, c.id);
      return [c.name, String(p.capacity), String(p.confirmed), String(p.reserved), String(p.available)];
    });
    const best = CENTRES.map((c) => ({ c, p: centrePlaces(s, c.id) })).sort((a, b) => b.p.available - a.p.available)[0];
    const pre = centrePlaces(s, "luttrellstown", "preschool");
    return {
      tool: "places_by_centre", effect: "read",
      text: `${g.available} afterschool places are free for January across the five centres: ${g.confirmed} of ${g.capacity} are confirmed and ${g.reserved} are held by offers. ${best.c.name} has the most room with ${best.p.available}. Preschool at Luttrellstown is counted on its own: ${pre.available} of ${pre.capacity} free.`,
      cols: ["Centre", "Capacity", "Confirmed", "Reserved", "Available"], rows,
      actions: [["Open the waiting lists", 1, () => goTab("Admissions", "waitlists")], ["Admissions overview", 0, () => goTab("Admissions", "overview")]],
    };
  }

  // 2. Waiting list
  if (/waiting|next on|top of the list|who should (we|i) offer/.test(t)) {
    const centre = CENTRES.find((c) => t.includes(c.id) || t.includes(c.name.toLowerCase().split(" ")[0].toLowerCase())) || CENTRES[0];
    const list = waitlist(s, centre.id, "afterschool", "January 2027");
    const p = centrePlaces(s, centre.id);
    if (!list.length) {
      return { tool: "waitlist_rank", effect: "read", text: `Nobody is waiting for a January afterschool place at ${centre.name}. ${p.available} places are free there.`,
        actions: [["Open the waiting lists", 1, () => goTab("Admissions", "waitlists")]] };
    }
    const top = list[0].app;
    return {
      tool: "waitlist_rank", effect: "read",
      text: `${nameOf(top.childId)} is first for ${centre.name}. ${matchReasons(s, top).slice(0, 2).join(". ")}. ${p.available} ${p.available === 1 ? "place is" : "places are"} free, so you can offer ${p.available >= list.length ? "everyone on the list" : "the first " + p.available}. The ranking follows your rules; the offer is yours to approve.`,
      cols: ["Position", "Child", "Days", "On list since"],
      rows: list.slice(0, 6).map((x) => [String(x.position), nameOf(x.app.childId), x.app.days.join(" "), fmtDate(x.app.created)]),
      actions: [["Review " + nameOf(top.childId).split(" ")[0] + "'s record", 1, () => openRecord(top.id)], ["Open the waiting list", 0, () => goTab("Admissions", "waitlists")]],
      links: list.slice(0, 3).map((x) => ({ id: x.app.id, label: nameOf(x.app.childId) })),
    };
  }

  // 3. Staffing
  if (/staff|short|ratio|cover|rota|sick|absen/.test(t)) {
    const gaps = staffingExceptions(s, WEEK.filter((d) => d >= DEMO_DATE));
    if (!gaps.length) {
      return { tool: "rota_vs_ratio", effect: "read", text: "Every centre has enough staff rostered against its configured ratio for the rest of this week. That is a calculation from the rota, not a compliance check.",
        actions: [["Open rotas", 1, () => goTab("People", "rotas")]] };
    }
    const g = gaps[0];
    const absent = s.shifts.find((x) => x.centreId === g.centreId && x.date === g.date && x.status === "absent");
    const who = absent ? emp(s, absent.empId) : undefined;
    const best = coverOptions(s, g.centreId, g.date).find((o) => o.suitable);
    const mgr = CENTRES.find((c) => c.id === g.centreId)!.managerId;
    return {
      tool: "rota_vs_ratio", effect: "read",
      text: `${gaps.length === 1 ? "One gap" : gaps.length + " gaps"} this week. ${centreName(g.centreId)} on ${fmtDate(g.date, true)} has ${g.staff} staff rostered from ${g.window.split(" to ")[0]} where the configured ratio needs ${g.required} for ${g.kids} children${who ? ", because " + who.first + " " + who.last + " is off" : ""}. ${best ? best.emp.first + " " + best.emp.last + " is the best fit for cover: " + best.notes.slice(0, 2).join(", ").toLowerCase() + "." : ""} The centre manager confirms cover; nothing is assigned until they do.`,
      cols: ["Centre", "Day", "Rostered", "Needed"],
      rows: gaps.map((x) => [centreName(x.centreId), fmtDate(x.date, true), String(x.staff), String(x.required)]),
      actions: [["Find cover", 1, () => goTab("People", "rotas")], ["Workforce dashboard", 0, () => goDashboard("workforce")]],
      links: [...(best ? [{ id: best.emp.id, label: best.emp.first + " " + best.emp.last }] : []), { id: mgr, label: empName(mgr) }],
    };
  }

  // 4. Registrations
  if (/registration|incomplete|missing|form/.test(t)) {
    const regs = s.registrations.filter((r) => r.status !== "approved").map((r) => ({ r, p: regProgress(s, r) })).sort((a, b) => a.p.pct - b.p.pct);
    const ready = regs.filter((x) => x.p.done).length;
    const low = regs.filter((x) => x.p.pct < 50);
    return {
      tool: "registration_progress", effect: "read",
      text: `${plural(regs.length, "registration")} ${regs.length === 1 ? "is" : "are"} still open. ${ready ? ready + " " + (ready === 1 ? "is" : "are") + " complete and ready for you to approve. " : ""}${low.length} ${low.length === 1 ? "is" : "are"} under half done; the most common gap is the health section. Every one opened with the enquiry answers already filled in.`,
      cols: ["Child", "Complete", "Missing"],
      rows: regs.slice(0, 6).map(({ r, p }) => [nameOf(r.childId), p.pct + "%", p.missing.slice(0, 2).join(", ") || "Nothing"]),
      actions: [["Open registrations", 1, () => goTab("Admissions", "registration")]],
      links: regs.slice(0, 3).map(({ r }) => ({ id: r.appId, label: nameOf(r.childId) })),
    };
  }

  // 5. Starters
  if (/start|new child|first day|joining/.test(t)) {
    const st = starters(s);
    const nextWeek = st.filter((e) => e.start >= addDays(DEMO_DATE, 6) && e.start <= addDays(DEMO_DATE, 12));
    const lead = nextWeek.length
      ? `${plural(nextWeek.length, "child", "children")} start next week.`
      : `Nobody starts next week: the centres close for Christmas. The next ${plural(st.length, "starter")} begin on ${fmtDate(st[0]?.start || "2027-01-04", true)}.`;
    return {
      tool: "starters", effect: "read",
      text: `${lead} ${st.filter((e) => { const ob = s.onboarding.find((o) => o.childId === e.childId); return ob && !ob.steps.welcome; }).length} of them still need a welcome pack. Onboarding tracks each step from accepted to first day.`,
      cols: ["Child", "Centre", "Starts", "Days"],
      rows: st.map((e) => [nameOf(e.childId), centreName(e.centreId), fmtDate(e.start, true), e.days.join(" ")]),
      actions: [["Open onboarding", 1, () => goTab("Admissions", "onboarding")]],
      links: st.slice(0, 4).map((e) => ({ id: e.childId, label: nameOf(e.childId) })),
    };
  }

  // 6. Policy acknowledgements
  if (/polic|acknowledg|collection policy|signed/.test(t)) {
    const ag = ackGaps(s, "POL-02");
    const gaps = ag.missing.map((id) => fam(s, id)).filter((f): f is NonNullable<typeof f> => !!f);
    const pol = ag.policy;
    const byCentre = CENTRES.map((c) => [c.name, String(gaps.filter((f) => s.enrolments.some((e) => e.familyId === f.id && e.centreId === c.id)).length)]).filter((r) => r[1] !== "0");
    return {
      tool: "policy_acknowledgements", effect: "read",
      text: `${plural(gaps.length, "family", "families")} haven't acknowledged ${pol.title} v${pol.version}, which changed on ${fmtDate(pol.updated)}. The Compliance Agent has a reminder ready for them; it goes when you approve it.`,
      cols: ["Centre", "Families outstanding"], rows: byCentre,
      actions: [["Review the reminder", 1, () => goTab("Childcare", "compliance")], ["Compliance dashboard", 0, () => goDashboard("compliance")]],
      links: gaps.slice(0, 4).map((f) => ({ id: f.id, label: f.name + " family" })),
    };
  }

  // 7. Money
  if (/owe|overdue|outstanding|debt|balance|unpaid|money|fees/.test(t)) {
    const o = outstanding(s);
    const total = o.reduce((a, x) => a + x.balance, 0);
    return {
      tool: "family_balances", effect: "read",
      text: `${eur(total)} is overdue across ${plural(o.length, "family", "families")}, counting charges past their due date after payments and subsidy. The largest is the ${fam(s, o[0]?.familyId)?.name || ""} family at ${eur(o[0]?.balance || 0)}. Reminders are drafted for Paul to review; nothing is sent or charged automatically.`,
      cols: ["Family", "Balance", "Last payment"],
      rows: o.slice(0, 6).map((x) => [(fam(s, x.familyId)?.name || "") + " family", eur(x.balance), x.lastPay ? fmtDate(x.lastPay) : "None on file"]),
      actions: [["Open outstanding payments", 1, () => goTab("Finance", "outstanding")]],
      links: o.slice(0, 3).map((x) => ({ id: x.familyId, label: (fam(s, x.familyId)?.name || "") + " family" })),
    };
  }

  // 8. Enquiries
  if (/enquir|lead|follow|call back/.test(t)) {
    const f = funnel(s);
    const due = awaitingFollowUp(s);
    const newest = s.applications.filter((a) => a.stage === "new").slice(0, 4);
    return {
      tool: "enquiries", effect: "read",
      text: `${f.open} enquiries are open: ${f.newCount} new, ${f.waitlist} on waiting lists and the rest contacted. ${plural(due.length, "family", "families")} have waited two days or more for a call. The newest came in this morning from the January places campaign.`,
      cols: ["Child", "Centre", "Received"],
      rows: newest.map((a) => [nameOf(a.childId), centreName(a.centreId), fmtDate(a.created)]),
      actions: [["Open enquiries", 1, () => goTab("Admissions", "enquiries")]],
      links: newest.map((a) => ({ id: a.id, label: nameOf(a.childId) })),
    };
  }

  // 9. Training
  if (/training|vetting|garda|first aid|expir/.test(t)) {
    const fl = trainingFlags(s);
    return {
      tool: "training_matrix", effect: "read",
      text: `${plural(fl.length, "item")} expire or need renewing in the next 60 days. Refreshers are booked by HR; vetting decisions stay with people.`,
      cols: ["Employee", "What", "Due"],
      rows: fl.slice(0, 6).map((x) => [empName(x.empId), x.what, fmtDate(x.date)]),
      actions: [["Open training", 1, () => goTab("People", "training")]],
    };
  }

  // 10. Family lookup by surname
  const famHit = s.families.find((f) => f.name.length > 3 && t.includes(f.name.toLowerCase()));
  if (famHit) {
    const kids = s.children.filter((c) => c.familyId === famHit.id);
    return {
      tool: "family_record", effect: "read",
      text: `The ${famHit.name} family has ${plural(kids.length, "child", "children")} with School Kids Aloud: ${kids.map((k) => k.first + " (" + (k.centreId ? centreName(k.centreId) : "no place yet") + ")").join(", ")}. Balance ${eur(balanceOf(s, famHit.id))}. Everything about them is on one record.`,
      actions: [["Open the family record", 1, () => openRecord(famHit.id)]],
      links: [{ id: famHit.id, label: famHit.name + " family" }, ...kids.map((k) => ({ id: k.id, label: k.first + " " + k.last }))],
    };
  }

  if (/duplicate|merge/.test(t)) {
    const d = s.duplicates.filter((x) => x.status === "open");
    return { tool: "duplicates", effect: "read", text: `${plural(d.length, "possible duplicate")} ${d.length === 1 ? "is" : "are"} waiting for review. Pulse flags them on shared email or phone and never merges on its own.`,
      actions: [["Review linked records", 1, () => goRecords("linked")]] };
  }
  return null;
}
