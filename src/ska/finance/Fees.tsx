/* Finance › Fees: the fee schedule (demo values) and what it bills each week. */
import { useState } from "react";
import { Card } from "../../components/ui";
import { CAMPS } from "../seed";
import { useSka } from "../store";
import { eur } from "../derive";
import { Field } from "../ui";
import { DEMO_RATES, LATE_FEE, WEEKS_PER_MONTH } from "./money";
import { DemoRates, Money } from "./shared";

const SERVICES = [
  { id: "afterschool", name: "Afterschool", per: "per day", note: "School collection, hot meal at 14:00, homework time, tea at 16:30, until 18:00." },
  { id: "hourclub", name: "Hour Club", per: "per day", note: "A short session after school for families who finish early." },
  { id: "preschool", name: "Preschool", per: "per day, above ECCE hours", note: "ECCE covers the core 15 hours a week; this is for extra hours." },
] as const;

export default function Fees() {
  const s = useSka();
  const [svc, setSvc] = useState<keyof typeof DEMO_RATES>("afterschool");
  const [days, setDays] = useState(4);
  const live = (id: string) => s.enrolments.filter((e) => e.service === id && (e.status === "active" || e.status === "starting"));
  const seasons = Array.from(new Set(CAMPS.map((c) => c.season))).map((season) => {
    const list = CAMPS.filter((c) => c.season === season);
    return { season, price: list[0].price, weeks: season === "Summer" ? list.length / 2 : 1, centres: Array.from(new Set(list.map((c) => c.centreId))).length };
  });
  const weekly = DEMO_RATES[svc] * days;
  return (
    <>
      <div className="sk-row is-between" style={{ marginBottom: 14 }}>
        <span className="sk-muted">One schedule for every centre. Subsidy (NCS) comes off each family's bill; ECCE hours are not charged.</span>
        <DemoRates />
      </div>
      <div className="fi-rates">
        {SERVICES.map((x) => {
          const e = live(x.id);
          const wk = e.reduce((t, r) => t + r.weeklyFee, 0);
          return (
            <Card key={x.id}>
              <div className="fi-rate">
                <div className="fi-rate-top"><b>{eur(DEMO_RATES[x.id])}</b><span>{x.name} · {x.per}</span></div>
                <span className="sk-muted">{x.note}</span>
                <span className="sk-muted">{e.length} places billed · <Money v={wk} /> a week before subsidy</span>
              </div>
            </Card>
          );
        })}
        <Card>
          <div className="fi-rate">
            <div className="fi-rate-top"><b>€{LATE_FEE.per}</b><span>Late collection · every {LATE_FEE.minutes} minutes after {LATE_FEE.after}</span></div>
            <span className="sk-muted">Added to the next statement. Staff record the time; nothing is charged automatically.</span>
          </div>
        </Card>
      </div>
      <div className="sk-grid is-main" style={{ marginTop: 14 }}>
        <Card title="Camps" meta="Price per child per week">
          <div className="sk-list">
            {seasons.map((c) => (
              <div key={c.season} className="sk-item">
                <div className="sk-item-main">
                  <div className="sk-item-title">{c.season} camp</div>
                  <div className="sk-item-sub">{c.weeks} {c.weeks === 1 ? "week" : "weeks"} · {c.centres} {c.centres === 1 ? "centre" : "centres"}</div>
                </div>
                <span className="sk-num" style={{ color: "var(--ink)" }}>{eur(c.price)}</span>
              </div>
            ))}
          </div>
        </Card>
        <Card title="Quick quote" meta="What a family would pay before subsidy">
          <div className="sk-grid" style={{ gap: 12 }}>
            <Field label="Service">
              <select value={svc} onChange={(e) => setSvc(e.target.value as keyof typeof DEMO_RATES)}>
                {SERVICES.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
              </select>
            </Field>
            <Field label="Days a week">
              <div className="sk-days">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} type="button" className={n === days ? "is-on" : ""} onClick={() => setDays(n)} aria-pressed={n === days}>{n}</button>
                ))}
              </div>
            </Field>
            <div className="sk-row is-between">
              <span className="sk-muted">Each week</span><b className="sk-num" style={{ color: "var(--ink)" }}>{eur(weekly)}</b>
            </div>
            <div className="sk-row is-between">
              <span className="sk-muted">Each month, on average</span><b className="sk-num" style={{ color: "var(--ink)" }}>{eur(weekly * WEEKS_PER_MONTH)}</b>
            </div>
          </div>
        </Card>
      </div>
    </>
  );
}
