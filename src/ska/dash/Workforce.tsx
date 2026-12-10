/* Workforce dashboard. Built around the questions a director asks about staff:
   are we covered today, where are this week's gaps, and what is waiting on a
   decision. Its identity colour is green; every tile drills into People. */
import { useMemo } from "react";
import { Card, Chip, PageHead, SectionHead } from "../../components/ui";
import { CENTRES, DEMO_DATE, empName, fmtDate } from "../seed";
import { coverage, staffingExceptions, trainingFlags } from "../derive";
import { useSka, setCentre } from "../store";
import { goTab, setIntent } from "../bridge";
import { CentreSwitcher, RecordLink, cls } from "../ui";
import CoverageChart from "../people/CoverageChart";
import { centreLabel, dayLabel, peak, ROTA_WEEK } from "../people/shared";
import type { CentreId } from "../types";
import "../people/people.css";

const toRota = (centreId: CentreId, date: string) => {
  setIntent("people:rota", { centreId, date });
  goTab("People", "rotas");
};

export default function Workforce(_: { tab: string }) {
  const s = useSka();
  const centres = CENTRES.filter((c) => s.centre === "all" || c.id === s.centre);
  const inScope = (c: string) => s.centre === "all" || c === s.centre;
  const today = useMemo(() => centres.map((c) => ({ c, cov: coverage(s, c.id, DEMO_DATE) })), [s, centres]);
  const week = useMemo(() => centres.map((c) => ({ c, days: ROTA_WEEK.map((d) => ({ d, cov: coverage(s, c.id, d) })) })), [s, centres]);
  const gaps = staffingExceptions(s, ROTA_WEEK).filter((g) => inScope(g.centreId));
  const leave = s.leave.filter((l) => l.status === "pending" && inScope(s.employees.find((e) => e.id === l.empId)?.centreId || ""));
  const flags = trainingFlags(s).filter((f) => inScope(s.employees.find((e) => e.id === f.empId)?.centreId || "")).sort((a, b) => a.date.localeCompare(b.date));
  const ts = s.timesheets.filter((t) => t.week === "2026-12-14" && t.status !== "approved" && inScope(s.employees.find((e) => e.id === t.empId)?.centreId || ""));
  const relief = s.shifts.filter((x) => ROTA_WEEK.includes(x.date) && inScope(x.centreId) && (x.status === "cover" || s.employees.find((e) => e.id === x.empId)?.role.includes("Relief")));
  const onToday = today.reduce((t, r) => t + peak(r.cov).staff, 0);
  const needToday = today.reduce((t, r) => t + peak(r.cov).required, 0);
  const worst = gaps[0];
  const worstCov = worst ? coverage(s, worst.centreId, worst.date) : null;
  const hours = centres.map((c) => {
    const list = s.timesheets.filter((t) => t.week === "2026-12-14" && s.employees.find((e) => e.id === t.empId)?.centreId === c.id);
    return { c, rota: list.reduce((a, t) => a + t.scheduled, 0), rec: list.reduce((a, t) => a + t.recorded, 0) };
  });
  const maxH = Math.max(1, ...hours.map((h) => Math.max(h.rota, h.rec)));

  const tiles: { label: string; value: string; note: string; tone?: "bad" | "warn"; go: () => void }[] = [
    { label: "On today against required", value: onToday + " of " + needToday, note: "At the busiest half hour, " + dayLabel(DEMO_DATE), tone: onToday < needToday ? "bad" : undefined, go: () => toRota((centres[0]?.id || "castleknock") as CentreId, DEMO_DATE) },
    { label: "Gaps this week", value: String(gaps.length), note: gaps.length ? gaps.map((g) => centreLabel(g.centreId) + " " + dayLabel(g.date).split(" ")[0]).join(", ") : "Every day meets the configured rule", tone: gaps.length ? "bad" : undefined, go: () => (worst ? toRota(worst.centreId, worst.date) : goTab("People", "rotas")) },
    { label: "Leave waiting", value: String(leave.length), note: leave.length ? "Oldest from " + empName(leave[0].empId) : "Nothing to decide", tone: leave.length ? "warn" : undefined, go: () => goTab("People", "leave") },
    { label: "Training due in 60 days", value: String(flags.length), note: new Set(flags.map((f) => f.empId)).size + " people", tone: flags.some((f) => f.tone === "bad") ? "warn" : undefined, go: () => goTab("People", "training") },
    { label: "Timesheets to approve", value: String(ts.length), note: ts.filter((t) => t.status === "exception").length + " with a variance", go: () => goTab("People", "timesheets") },
    { label: "Relief and cover shifts", value: String(relief.length), note: "This week, from the relief pool", go: () => goTab("People", "team") },
  ];

  return (
    <div className="sk-page wf-page">
      <PageHead title="Workforce" sub={s.employees.filter((e) => inScope(e.centreId)).length + " staff. " + (gaps.length ? gaps.length + " centre " + (gaps.length === 1 ? "day" : "days") + " below the configured rule this week." : "Every centre day covered this week.")}>
        <CentreSwitcher />
      </PageHead>

      <div className="wf-tiles">
        {tiles.map((t, i) => (
          <button key={t.label} type="button" className={cls("wf-tile", t.tone && "is-" + t.tone)} style={{ ["--i" as string]: String(i) }} onClick={t.go}>
            <span className="wf-tile-l">{t.label}</span>
            <b className="wf-tile-v">{t.value}</b>
            <span className="wf-tile-n">{t.note}</span>
          </button>
        ))}
      </div>

      <div className="sk-grid is-main" style={{ marginTop: 14 }}>
        <Card title="Today by centre" meta="Filled: staff in the room at the busiest half hour. Open: what the configured rule needs.">
          <div className="wf-today">
            {today.map(({ c, cov }) => (
              <button key={c.id} type="button" className="wf-today-row" onClick={() => toRota(c.id, DEMO_DATE)}>
                <span className="wf-today-c"><span className="sk-centre-dot" style={{ background: c.colour }} />{centreLabel(c.id)}</span>
                <span className="wf-dots" aria-hidden="true">
                  {Array.from({ length: Math.max(peak(cov).required, peak(cov).staff) }, (_, i) => (
                    <i key={i} className={cls(i < peak(cov).staff ? "is-on" : "is-gap", i >= peak(cov).required && "is-extra")} />
                  ))}
                </span>
                <span className={cls("wf-today-n", cov.short && "is-short")}>{peak(cov).staff} of {peak(cov).required}</span>
                <span className="sk-muted wf-today-k">{cov.kids} children</span>
              </button>
            ))}
          </div>
        </Card>

        <Card title={worst ? "Next gap: " + centreLabel(worst.centreId) + ", " + dayLabel(worst.date) : "No gaps this week"}
          meta={worst ? worst.staff + " staff for " + worst.kids + " children, rule needs " + worst.required + " from " + worst.window : "The configured rule is met every day."}>
          {worstCov ? (
            <button type="button" className="wf-chartbtn" onClick={() => toRota(worst!.centreId, worst!.date)} aria-label="Open this day in Rotas">
              <CoverageChart slots={worstCov.slots} compact />
              <span className="wf-drill">Find cover in Rotas</span>
            </button>
          ) : <Chip tone="ok">All covered</Chip>}
        </Card>
      </div>

      <SectionHead title="This week" meta="Staff against required at each centre's busiest half hour. Select a day to open it." />
      <Card pad={false}>
        <div className="wf-heat" style={{ ["--n" as string]: String(ROTA_WEEK.length) }}>
          <div />
          {ROTA_WEEK.map((d) => <div key={d} className="wf-heat-h">{dayLabel(d)}</div>)}
          {week.map(({ c, days }) => (
            <div key={c.id} className="wf-heat-row">
              <div className="wf-heat-c">{centreLabel(c.id)}</div>
              {days.map(({ d, cov }) => {
                const m = peak(cov).staff - peak(cov).required;
                return (
                  <button key={d} type="button" onClick={() => toRota(c.id, d)}
                    className={cls("wf-heat-cell", m < 0 ? "is-short" : m === 0 ? "is-exact" : "is-spare", d === DEMO_DATE && "is-today")}
                    aria-label={centreLabel(c.id) + " " + dayLabel(d) + ": " + peak(cov).staff + " of " + peak(cov).required}>
                    <b>{peak(cov).staff}/{peak(cov).required}</b>
                    <span>{m < 0 ? "short " + -m : m === 0 ? "exact" : "+" + m}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </Card>

      <div className="sk-grid is-3" style={{ marginTop: 14 }}>
        <Card title="Hours this week" meta="Rota against recorded, week of 14 December">
          <div className="wf-hours">
            {hours.map((h) => (
              <button key={h.c.id} type="button" className="wf-hours-row" onClick={() => { setCentre(h.c.id); goTab("People", "timesheets"); }}>
                <span className="wf-hours-c">{centreLabel(h.c.id)}</span>
                <span className="wf-hours-bars">
                  <i className="is-rota" style={{ transform: `scaleX(${h.rota / maxH})` }} />
                  <i className="is-rec" style={{ transform: `scaleX(${h.rec / maxH})` }} />
                </span>
                <span className="sk-num wf-hours-n">{h.rec.toFixed(0)}h</span>
              </button>
            ))}
          </div>
          <div className="pp-cov-legend"><span><i className="is-rota" /> Rota</span><span><i className="is-bar" /> Recorded</span></div>
        </Card>
        <Card title="Leave waiting" meta={leave.length ? "Checked for clashes on the Leave tab" : "Nothing to decide"}>
          <div className="sk-list">
            {leave.map((l) => (
              <button key={l.id} type="button" className="sk-item wf-listbtn" onClick={() => goTab("People", "leave")}>
                <div className="sk-item-main">
                  <div className="sk-item-title">{empName(l.empId)}</div>
                  <div className="sk-item-sub">{l.kind}, {fmtDate(l.from)}{l.to !== l.from ? " to " + fmtDate(l.to) : ""}</div>
                </div>
                <Chip tone="warn">Waiting</Chip>
              </button>
            ))}
            {leave.length === 0 && <p className="sk-muted">No requests waiting.</p>}
          </div>
        </Card>
        <Card title="Training falling due" meta="Next 60 days">
          <div className="sk-list">
            {flags.slice(0, 5).map((f) => (
              <div key={f.empId + f.what} className="sk-item">
                <span className={cls("pp-flag", "is-" + f.tone)} aria-hidden="true" />
                <div className="sk-item-main">
                  <div className="sk-item-title"><RecordLink id={f.empId} muted /></div>
                  <div className="sk-item-sub">{f.what}, {fmtDate(f.date)}</div>
                </div>
              </div>
            ))}
            {flags.length > 5 && <button type="button" className="sk-link" onClick={() => goTab("People", "training")}>All {flags.length} on the Training tab</button>}
            {flags.length === 0 && <p className="sk-muted">Everyone is current.</p>}
          </div>
        </Card>
      </div>
      <p className="sk-muted" style={{ marginTop: 14 }}>
        Required staff is calculated from each centre's configured ratio and the usual arrival pattern. It supports a manager's judgement and is not, on its own, evidence of regulatory compliance.
      </p>
    </div>
  );
}
