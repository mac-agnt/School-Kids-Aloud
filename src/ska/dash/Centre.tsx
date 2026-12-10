/* Centre operations: today in each centre, as staff have recorded it, and
   this week's staffing against the configured ratio. Orange identity.
   Nothing here is inferred: arrivals, handovers and collections are staff entries. */
import { Btn, Card, Chip, PageHead, SectionHead } from "../../components/ui";
import { CENTRES, DEMO_DATE, WEEK, dayOf, fmtDate } from "../seed";
import { useSka } from "../store";
import { centreName, coverage } from "../derive";
import { goTab, setIntent } from "../bridge";
import { CENTRE_SHORT, Restricted } from "../ui";
import { Dots, Figure, plural } from "./parts/charts";
import { centreToday, coverOn, weekGaps } from "./parts/metrics";
import type { CentreId } from "../types";

export default function Centre(_: { tab: string }) {
  const s = useSka();
  const rows = CENTRES.map((c) => ({ c, t: centreToday(s, c.id) }));
  const sum = rows.reduce((a, { t }) => ({ expected: a.expected + t.expected, inRoom: a.inRoom + t.inRoom, toCollect: a.toCollect + t.toCollect, absent: a.absent + t.absent, inc: a.inc + t.incidentsToday }),
    { expected: 0, inRoom: 0, toCollect: 0, absent: 0, inc: 0 });
  const gaps = weekGaps(s);
  const openCentre = (id: CentreId, tab: string) => {
    setIntent("childcare:centre", id);
    goTab("Childcare", tab);
  };

  return (
    <div className="sk-page dk is-ops">
      <PageHead
        title={<span className="dk-id">Centre operations</span>}
        sub={`Today at 14:25. ${sum.expected} children expected across five centres, ${sum.toCollect} still to collect from school.`}
        actions={<Btn variant="primary" onClick={() => goTab("Childcare", "attendance")}>Attendance</Btn>}
      />

      <div className="dk-band is-accent">
        <div><Figure label="Expected today" value={sum.expected} note="Afterschool, Tuesday pattern" /></div>
        <div><Figure label="Checked in by staff" value={sum.inRoom} note={sum.absent + " absences notified"} /></div>
        <div><Figure label="Still to collect from school" value={sum.toCollect} note="Senior groups leave school from 14:20" /></div>
        <div><Figure label="Staffing gaps this week" value={gaps.length} tone={gaps.length ? "bad" : "ok"} note={gaps.length ? gaps.map((g) => CENTRE_SHORT[g.centreId] + " " + dayOf(g.date)).join(", ") : "None"} /></div>
      </div>

      <SectionHead title="Each centre now" meta="Press a centre for its attendance" />
      <div className="dk-live">
        {rows.map(({ c, t }, i) => {
          const short = t.staffNow < t.requiredNow;
          return (
            <button key={c.id} type="button" className={"dk-centre" + (short ? " is-short" : "")} style={{ ["--i" as string]: i }} onClick={() => openCentre(c.id, "attendance")}>
              <span className="dk-centre-name"><span className="sk-centre-dot" style={{ background: c.colour }} />{c.name}</span>
              <span className="dk-centre-big"><b>{t.inRoom}</b><span>in of {t.expected} expected</span></span>
              <span className="dk-centre-rows">
                <div><span>To collect</span><b>{t.toCollect}</b></div>
                <div><span>Handed over</span><b>{t.handed}</b></div>
                <div><span>Absent</span><b>{t.absent}</b></div>
                <div><span>Incidents today</span><b>{t.incidentsToday}</b></div>
              </span>
              <span className="sk-row is-between">
                <span className="sk-muted">Staff now</span>
                <Dots have={t.staffNow} need={t.requiredNow} />
              </span>
              <span className="sk-muted">Peak {t.peak.t}: {t.peak.children} children, {t.peak.staff} of {t.peak.required} staff</span>
            </button>
          );
        })}
      </div>

      <div className="sk-grid is-main" style={{ marginTop: 14 }}>
        <Card title="This week against the configured ratio" meta="Children expected, per centre and day. Red where rostered staff fall short." actions={<Btn size="sm" variant="ghost" onClick={() => goTab("People", "rotas")}>Rotas</Btn>}>
          <div className="dk-heat" role="table">
            <span className="is-h" />
            {WEEK.map((d) => <span key={d} className="is-h">{dayOf(d)} {fmtDate(d).split(" ")[0]}</span>)}
            {CENTRES.map((c) => (
              <Row key={c.id} id={c.id} />
            ))}
          </div>
          <p className="sk-muted" style={{ margin: "12px 0 0" }}>The ratio is the configured example for each centre. It guides the manager; it is not proof of compliance on its own.</p>
        </Card>
        <Card title="Gaps to close" meta={gaps.length ? plural(gaps.length, "session") : "All covered"}>
          {gaps.length === 0 && <p className="sk-muted" style={{ margin: 0 }}>Every session this week has the staff the configured ratio asks for.</p>}
          <div className="sk-list">
            {gaps.map((g) => (
              <div key={g.centreId + g.date} className="sk-item">
                <div className="sk-item-main">
                  <div className="sk-item-title">{centreName(g.centreId)}, {fmtDate(g.date, true)}</div>
                  <div className="sk-item-sub">{g.kids} expected, {g.staff} rostered, {g.required} needed, {g.window}. Cover is assigned only when the centre manager confirms.</div>
                </div>
                <Btn size="sm" variant="primary" onClick={() => goTab("People", "rotas")}>Find cover</Btn>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <SectionHead title="Incidents and accidents" meta="Counts here; details are restricted to centre managers and safeguarding leads" />
      <Card>
        <div className="sk-grid is-4">
          {rows.slice(0, 4).map(({ c, t }) => (
            <Figure key={c.id} label={c.name} value={t.incidentsOpen} note={t.incidentsOpen === 1 ? "open record" : "open records"} />
          ))}
        </div>
        <div className="sk-row" style={{ marginTop: 14 }}>
          <Restricted what="safeguarding" refId="incidents-overview" audit={false}>
            <Btn size="sm" onClick={() => goTab("Childcare", "dailycare")}>Open daily care records</Btn>
          </Restricted>
          <Chip tone="neutral">Luttrellstown: {rows[4].t.incidentsOpen} open</Chip>
        </div>
      </Card>
    </div>
  );
}

function Row({ id }: { id: CentreId }) {
  const s = useSka();
  return (
    <>
      <span className="is-c">{CENTRE_SHORT[id]}</span>
      {WEEK.map((d) => {
        const cov = coverage(s, id, d);
        const fixed = cov.short ? false : coverOn(s, id, d).length > 0;
        const past = d < DEMO_DATE;
        return (
          <span key={d} className={"is-cell" + (cov.short ? " is-gap" : fixed ? " is-fixed" : "") + (past ? " is-past" : "")}
            title={`${cov.kids} children, ${cov.short ? "short at " + cov.window : fixed ? "covered after an absence" : "covered"}`}>
            {cov.kids}
          </span>
        );
      })}
    </>
  );
}
