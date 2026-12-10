/* Dashboards overview: one sentence on where to look, then one tile per
   dashboard with its main number, a small trend and what moved. Tiles that
   need a look come first. Every figure is the same one its dashboard shows. */
import type { ReactNode } from "react";
import { Chip, PageHead } from "../../components/ui";
import { DEMO_DATE, WEEK, addDays, dayOf, daysBetween } from "../seed";
import { can, useSka } from "../store";
import { awaitingFollowUp, centreName, eur, expectedOn, funnel, groupPlaces } from "../derive";
import { goDashboard } from "../bridge";
import { Spark, enquiriesByMonth, enquiriesByWeek, plural } from "./parts/charts";
import { centreToday, complianceSummary, moneySummary, weekGaps } from "./parts/metrics";
import { CENTRES } from "../seed";

type Tile = { id: string; name: string; cls: string; num: ReactNode; unit: string; spark: number[]; moved: ReactNode; attention: number; why?: string };

export default function Overview(_: { tab: string }) {
  const s = useSka();
  const g = groupPlaces(s);
  const f = funnel(s);
  const pending = s.proposals.filter((p) => p.status === "pending").length;
  const gaps = weekGaps(s);
  const today = CENTRES.map((c) => centreToday(s, c.id));
  const expected = today.reduce((t, x) => t + x.expected, 0);
  const toCollect = today.reduce((t, x) => t + x.toCollect, 0);
  const comp = complianceSummary(s);
  const money = moneySummary(s);
  const follow = awaitingFollowUp(s);
  const offersSoon = s.offers.filter((o) => (o.status === "sent" || o.status === "reserved") && daysBetween(DEMO_DATE, o.expires) <= 2).length;
  const leavePending = s.leave.filter((l) => l.status === "pending").length;
  const shiftsByDay = WEEK.map((d) => s.shifts.filter((x) => x.date === d && x.status !== "absent").length);
  const feeWeeks = Array.from({ length: 6 }, (_, k) => {
    const to = addDays(DEMO_DATE, -7 * (5 - k)), from = addDays(to, -6);
    return s.fees.filter((x) => x.amount > 0 && x.kind !== "Camp" && x.date >= from && x.date <= to).reduce((t, x) => t + x.amount, 0);
  });
  const coll = comp.collection;
  const finance = can("finance", s.role);

  const tiles: Tile[] = [
    { id: "executive", name: "Executive", cls: "is-exec", num: `${g.confirmed} of ${g.capacity}`, unit: "January places confirmed", spark: enquiriesByWeek(s, 8),
      moved: <><b>{plural(pending, "decision")}</b> waiting for you. {g.available} places free, {g.reserved} held by offers.</>, attention: pending ? 1 : 0, why: pending ? "Decisions waiting" : undefined },
    { id: "admissions", name: "Admissions", cls: "is-adm", num: f.open, unit: "open enquiries", spark: enquiriesByMonth(s, 6).map((m) => m.value),
      moved: <>{f.waitlist} on waiting lists. <b>{plural(follow.length, "follow-up")}</b> overdue{offersSoon ? `, ${plural(offersSoon, "offer")} expiring within two days` : ""}.</>,
      attention: follow.length > 3 || offersSoon ? 1 : 0, why: follow.length > 3 ? "Follow-ups slipping" : offersSoon ? "Offers expiring" : undefined },
    { id: "centre", name: "Centre operations", cls: "is-ops", num: expected, unit: "children expected today", spark: WEEK.map((d) => CENTRES.reduce((t, c) => t + expectedOn(s, c.id, d).length, 0)),
      moved: gaps.length ? <><b>{centreName(gaps[0].centreId)}, {dayOf(gaps[0].date)}</b>: {gaps[0].staff} staff where the configured ratio needs {gaps[0].required}. {toCollect} children still to collect from school now.</> : <>Every session covered this week. {toCollect} children still to collect from school now.</>,
      attention: gaps.length ? 3 : 0, why: gaps.length ? "Staffing gap" : undefined },
    { id: "workforce", name: "Workforce", cls: "is-work", num: s.employees.length, unit: "staff across five centres and head office", spark: shiftsByDay,
      moved: <>{plural(leavePending, "leave request")} to decide, {plural(comp.flags.length, "training or vetting date")} in the next 60 days.</>, attention: comp.flags.some((x) => x.tone === "bad") ? 1 : 0, why: "Expiring dates" },
    { id: "commercial", name: "Commercial", cls: "is-comm", num: finance ? eur(money.total) : "Restricted", unit: finance ? "outstanding across family accounts" : "Financial figures are limited to finance roles", spark: feeWeeks,
      moved: finance ? <>{eur(money.weekly)} in fees a week. <b>{plural(money.overdue.length, "family", "families")}</b> over three weeks behind, {plural(money.fundingFlags.length, "funding record")} to check.</> : <>Switch to the Executive or Finance role to see this tile.</>,
      attention: finance && money.overdue.length > 5 ? 1 : 0, why: "Overdue accounts" },
    { id: "compliance", name: "Compliance", cls: "is-comp", num: comp.ackMissing, unit: "policy acknowledgements outstanding", spark: comp.famPols.map((p) => p.missing.length),
      moved: coll && coll.missing.length ? <><b>{plural(coll.missing.length, "family", "families")}</b> have not acknowledged the Collection Policy v{coll.policy.version}, sent on 1 December.</> : <>Every family is on the current Collection Policy.</>,
      attention: coll && coll.missing.length ? 2 : 0, why: "Policy acknowledgements" },
  ];
  const order = tiles.slice().sort((a, b) => b.attention - a.attention);
  const look = order.filter((t) => t.attention);

  const lede = look.length
    ? <>Start with <b>{look[0].name}</b>{look[0].id === "centre" && gaps.length ? <>: {centreName(gaps[0].centreId)} is short on {dayOf(gaps[0].date) === "Wed" ? "Wednesday" : dayOf(gaps[0].date)} afternoon</> : null}
      {look[1] ? <>, then <b>{look[1].name}</b>{look[1].id === "compliance" && coll ? <> where {coll.missing.length} families are behind on the new Collection Policy</> : null}</> : null}. The rest is moving as expected.</>
    : <>Nothing needs a look this afternoon. Places, staffing and compliance are where they should be.</>;

  return (
    <div className="sk-page dk">
      <PageHead title="Overview" sub="Tuesday 15 December, 14:25. Six dashboards, one set of records." />
      <p className="dk-lede">{lede}</p>
      <div className="dk-tiles">
        {order.map((t, i) => (
          <button key={t.id} type="button" className={"dk-tile " + t.cls} style={{ ["--i" as string]: i, ["--dash" as string]: `var(${dashVar(t.cls)})` }} onClick={() => goDashboard(t.id)}>
            <span className="dk-tile-bar" />
            <span className="dk-tile-top">
              <span className="dk-tile-name">{t.name}</span>
              {t.attention ? <Chip tone={t.attention > 1 ? "warn" : "neutral"}>{t.attention > 1 ? "Needs a look" : t.why || "One to watch"}</Chip> : null}
            </span>
            <span className="dk-tile-main">
              <span>
                <span className="dk-tile-num">{t.num}</span>
                <span className="dk-tile-unit">{t.unit}</span>
              </span>
              <Spark values={t.spark} w={110} h={40} />
            </span>
            <span className="dk-tile-moved">{t.moved}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

const dashVar = (cls: string) => ({ "is-exec": "--accent", "is-adm": "--sk-teal", "is-ops": "--sk-orange", "is-work": "--sk-green", "is-comm": "--sk-yellow", "is-comp": "--sk-pink" })[cls] || "--accent";
