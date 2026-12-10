/* Finance › Overview. */
import { Btn, Card } from "../../components/ui";
import { useSka } from "../store";
import { goTab } from "../bridge";
import { RecordLink, fmtShort } from "../ui";
import { DEMO_DATE } from "../seed";
import { LATE_FEE, ageing, billed, collected, fundingExpected, lateFees, overdueAccounts, subsidised, weekly } from "./money";
import { Bars, DemoRates, Figure, Money } from "./shared";

export const weekLabel = (iso: string) => fmtShort(iso);

export default function Overview() {
  const s = useSka();
  const from = "2026-12-01";
  const bill = billed(s, from, DEMO_DATE);
  const coll = collected(s, from, DEMO_DATE);
  const sub = subsidised(s, from, DEMO_DATE);
  const od = overdueAccounts(s);
  const odTotal = od.reduce((t, a) => t + a.overdue, 0);
  const fund = fundingExpected(s);
  const late = lateFees(s);
  const age = ageing(s);
  const weeks = weekly(s);
  return (
    <>
      <div className="fi-figs">
        <Figure label="Billed this month" value={<Money v={bill} />} note="1 to 15 December, before subsidy" />
        <Figure label="Collected this month" value={<Money v={coll} />} note={<>Plus <Money v={sub} /> in NCS subsidy</>} />
        <Figure label="Overdue" tone={od.length ? "bad" : undefined} value={<Money v={odTotal} />} note={od.length + " families past their due date"} />
        <Figure label="Funding expected each month" value={<Money v={fund.monthly} />} note={fund.ncs + " NCS awards, " + fund.ecce + " ECCE places"} />
      </div>
      <div className="sk-grid is-main">
        <Card title="Billed and collected by week" meta="Fees, camps and late collection, against payments received" actions={<DemoRates />}>
          <Bars
            lineName="Collected"
            data={weeks.map((w) => ({
              label: weekLabel(w.week),
              parts: [
                { v: w.care, color: "var(--accent)", name: "Care fees" },
                { v: w.camps, color: "var(--sk-teal)", name: "Camps" },
                { v: w.late, color: "var(--sk-orange)", name: "Late collection" },
              ],
              line: w.collected,
            }))}
          />
        </Card>
        <Card title="Overdue by age" meta="Oldest charge first, after payments and subsidy"
          actions={<Btn size="sm" onClick={() => goTab("Finance", "outstanding")}>Open</Btn>}>
          <div className="fi-age">
            {age.map((b) => (
              <div key={b.id}>
                <span>{b.label}</span>
                <b><Money v={b.amount} /></b>
                <em>{b.families} {b.families === 1 ? "family" : "families"}</em>
              </div>
            ))}
          </div>
          <div className="sk-list" style={{ marginTop: 12 }}>
            {od.slice(0, 4).map((a) => (
              <div key={a.familyId} className="sk-item">
                <div className="sk-item-main">
                  <div className="sk-item-title"><RecordLink id={a.familyId} /></div>
                  <div className="sk-item-sub">{a.oldestDays} days past due · last paid {a.lastPay ? fmtShort(a.lastPay) : "never"}</div>
                </div>
                <Money v={a.overdue} tone="bad" />
              </div>
            ))}
          </div>
        </Card>
      </div>
      <div className="sk-grid is-2" style={{ marginTop: 14 }}>
        <Card title="Late collection" meta={"€" + LATE_FEE.per + " for every " + LATE_FEE.minutes + " minutes after " + LATE_FEE.after}>
          <div className="sk-row is-between">
            <div className="sk-big"><Money v={late.amount} /></div>
            <span className="sk-muted">{late.count} late collections this term</span>
          </div>
          <div className="sk-list" style={{ marginTop: 8 }}>
            {late.lines.map((l) => (
              <div key={l.id} className="sk-item">
                <div className="sk-item-main"><div className="sk-item-title"><RecordLink id={l.familyId} /></div><div className="sk-item-sub">{fmtShort(l.date)} · {l.ref}</div></div>
                <Money v={l.amount} />
              </div>
            ))}
          </div>
        </Card>
        <Card title="Funding" meta="National Childcare Scheme and ECCE records on file"
          actions={<Btn size="sm" onClick={() => goTab("Finance", "funding")}>Open</Btn>}>
          <div className="sk-grid is-2" style={{ gap: 12 }}>
            <Figure label="NCS each week" value={<Money v={fund.ncsWeek} />} note={fund.ncs + " awards"} />
            <Figure label="ECCE each week" value={<Money v={fund.ecceWeek} />} note={fund.ecce + " places at the demo capitation"} />
          </div>
          <p className="sk-muted" style={{ margin: "12px 0 0" }}>
            {s.funding.filter((f) => f.status !== "active").length} records need a look: expiring, awaiting CHICK or to reconcile. A link to the funding systems is a proposed integration, not part of this demo.
          </p>
        </Card>
      </div>
    </>
  );
}
