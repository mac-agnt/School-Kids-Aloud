/* Commercial dashboard: fees, funding, places and campaigns, each figure worked
   out from the same records as Finance and Marketing so they always agree.
   Yellow marks this dashboard; it is used on the mark and the camps chart only. */
import { useMemo } from "react";
import { Btn, Card, PageHead } from "../../components/ui";
import { CAMPS, CENTRES, DEMO_DATE } from "../seed";
import { can, useSka } from "../store";
import { centrePlaces, groupPlaces } from "../derive";
import { goTab, setIntent } from "../bridge";
import { CENTRE_SHORT, PlacesBar, Table, fmtShort, type Col } from "../ui";
import { ECCE_WEEKLY_DEMO, WEEKS_PER_MONTH, ageing, avgWeeklyAfterschool, overdueAccounts, weekly } from "../finance/money";
import { Bars, DemoRates, Figure, Money, Ring } from "../finance/shared";
import { perfOf } from "../marketing/perf";
import type { Campaign } from "../types";
import "../finance/finance.css";

const SCHOOL_WEEKS = 38;

export default function Commercial(_: { tab: string }) {
  const s = useSka();
  const allowed = can("finance", s.role);
  const weeks = useMemo(() => weekly(s), [s]);
  const last3 = weeks.slice(3).reduce((t, w) => t + w.total, 0);
  const prior3 = weeks.slice(0, 3).reduce((t, w) => t + w.total, 0);
  const change = prior3 ? ((last3 - prior3) / prior3) * 100 : 0;
  const billedAll = weeks.reduce((t, w) => t + w.total, 0);
  const sub6 = -s.fees.filter((l) => l.kind === "NCS subsidy" && l.date >= weeks[0].week && l.date <= DEMO_DATE).reduce((t, l) => t + l.amount, 0);
  const collectedAll = weeks.reduce((t, w) => t + w.collected, 0);
  const rate = billedAll - sub6 > 0 ? (collectedAll / (billedAll - sub6)) * 100 : 0;
  const group = groupPlaces(s);
  const empty = group.capacity - group.confirmed;
  const avg = avgWeeklyAfterschool(s);
  const od = overdueAccounts(s);
  const odTotal = od.reduce((t, a) => t + a.overdue, 0);
  const age = ageing(s);
  const care = weeks.reduce((t, w) => t + w.care, 0);
  const ecce = s.funding.filter((f) => f.scheme === "ECCE").length * ECCE_WEEKLY_DEMO * weeks.length;
  const mix = [
    { name: "Paid by families", v: Math.max(0, care - sub6), color: "var(--accent)" },
    { name: "NCS subsidy", v: sub6, color: "var(--sk-teal)" },
    { name: "ECCE capitation (demo)", v: ecce, color: "var(--sk-green)" },
  ];
  const mixTotal = mix.reduce((t, m) => t + m.v, 0) || 1;

  const seasons = (["Christmas", "Mid-term", "Easter", "Summer"] as const).map((season) => {
    const camps = CAMPS.filter((c) => c.season === season);
    const ids = new Set(camps.map((c) => c.id));
    const booked = s.campBookings.filter((b) => ids.has(b.campId) && b.status === "confirmed");
    const cap = camps.reduce((t, c) => t + c.capacity, 0);
    const value = booked.reduce((t, b) => t + (camps.find((c) => c.id === b.campId)?.price || 0), 0);
    const potential = camps.reduce((t, c) => t + c.capacity * c.price, 0);
    return { season, booked: booked.length, cap, value, potential, from: camps[0]?.from || "" };
  });

  const cols: Col<Campaign>[] = [
    { key: "n", label: "Campaign", width: "2fr", sort: (c) => c.name, render: (c) => <span style={{ color: "var(--ink)", fontWeight: 500 }}>{c.name}</span> },
    { key: "e", label: "Enquiries", width: ".7fr", num: true, sort: (c) => perfOf(s, c.id).enquiries.length, render: (c) => perfOf(s, c.id).enquiries.length },
    { key: "o", label: "Offers", width: ".6fr", num: true, sort: (c) => perfOf(s, c.id).offers, render: (c) => perfOf(s, c.id).offers },
    { key: "r", label: "Enrolled", width: ".6fr", num: true, sort: (c) => perfOf(s, c.id).enrolled, render: (c) => perfOf(s, c.id).enrolled },
    { key: "v", label: "Year value", width: ".9fr", num: true, sort: (c) => perfOf(s, c.id).offers, render: (c) => {
      const p = perfOf(s, c.id);
      return <Money v={(p.enrolled + p.offers) * avg * SCHOOL_WEEKS} />;
    } },
  ];

  return (
    <div className="sk-page">
      <PageHead
        title={<><span className="cm-mark" aria-hidden="true" />Commercial</>}
        sub="Fees, funding, places and campaigns, worked out from the same records as Finance and Marketing."
        actions={<DemoRates />}
      />
      {!allowed && <div className="sk-note is-warn" style={{ marginBottom: 14 }}>Money figures are limited to Finance and the Executive. Places and campaign counts stay visible.</div>}
      <div className="fi-figs">
        <Figure label="Billed, last three weeks" value={<Money v={last3} />} note={(change >= 0 ? "Up " : "Down ") + Math.abs(change).toFixed(1) + "% on the three weeks before"} />
        <Figure label="Collected against billed" value={allowed ? rate.toFixed(1) + "%" : <Money v={0} />} note="Six weeks, after NCS subsidy" />
        <Figure label="Empty places each month" value={<Money v={empty * avg * WEEKS_PER_MONTH} />} note={empty + " of " + group.capacity + " January places not yet confirmed"} />
        <Figure label="Overdue" tone={od.length ? "bad" : undefined} value={<Money v={odTotal} />} note={od.length + " families"} />
      </div>

      <div className="sk-grid is-main">
        <Card title="Weekly revenue" meta="Care fees, camps and late collection, with payments received" actions={<Btn size="sm" onClick={() => goTab("Finance", "overview")}>Finance</Btn>}>
          <Bars
            lineName="Collected"
            data={weeks.map((w) => ({
              label: fmtShort(w.week),
              parts: [
                { v: w.care, color: "var(--accent)", name: "Care fees" },
                { v: w.camps, color: "var(--sk-yellow)", name: "Camps" },
                { v: w.late, color: "var(--sk-orange)", name: "Late collection" },
              ],
              line: w.collected,
            }))}
          />
        </Card>
        <Card title="Who pays for care" meta="Last six weeks of care fees">
          <div className="fi-ringrow">
            <Ring parts={allowed ? mix : mix.map((m) => ({ ...m, v: 1 }))} centre={allowed ? <><b>{Math.round((mix[0].v / mixTotal) * 100)}%</b>families</> : <Money v={0} />} />
            <div className="fi-keyed">
              {mix.map((m) => (
                <div key={m.name}><i style={{ background: m.color }} />{m.name}<b>{allowed ? Math.round((m.v / mixTotal) * 100) + "%" : ""}</b></div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      <div className="sk-grid is-2" style={{ marginTop: 14 }}>
        <Card title="Places and what they are worth" meta={"January afterschool · " + group.confirmed + " of " + group.capacity + " confirmed"}
          actions={<Btn size="sm" onClick={() => goTab("Admissions", "waitlists")}>Waiting lists</Btn>}>
          <div className="cm-centres">
            {CENTRES.map((c) => {
              const p = centrePlaces(s, c.id);
              const free = p.capacity - p.confirmed;
              return (
                <div key={c.id} className="cm-centre">
                  <b>{CENTRE_SHORT[c.id]}</b>
                  <PlacesBar capacity={p.capacity} confirmed={p.confirmed} reserved={p.reserved} />
                  <span className="sk-num">{p.confirmed}/{p.capacity}</span>
                  <span className="sk-num"><Money v={free * avg * WEEKS_PER_MONTH} /></span>
                </div>
              );
            })}
          </div>
          <p className="sk-muted" style={{ margin: "12px 0 0" }}>Value of each centre's unconfirmed places a month, at the average weekly afterschool fee (demo rates).</p>
        </Card>
        <Card title="Camps booked ahead" meta="Confirmed bookings against capacity">
          <div className="cm-camps">
            {seasons.map((c) => (
              <div key={c.season} className="cm-camp">
                <span><b style={{ color: "var(--ink)", fontWeight: 500 }}>{c.season}</b><br /><span className="sk-muted">{fmtShort(c.from)} · {c.booked} of {c.cap}</span></span>
                <span className="cm-camp-bar"><span style={{ width: (c.cap ? (c.booked / c.cap) * 100 : 0) + "%" }} /></span>
                <span className="sk-num"><Money v={c.value} /></span>
              </div>
            ))}
          </div>
          <p className="sk-muted" style={{ margin: "12px 0 0" }}>
            Summer is {Math.round((seasons[3].booked / Math.max(1, seasons[3].cap)) * 100)}% booked. A full summer would bring in <Money v={seasons[3].potential} />.
          </p>
        </Card>
      </div>

      <div className="sk-grid is-main" style={{ marginTop: 14 }}>
        <Card title="What campaigns brought in" meta="Enquiries are real application records; year value counts offers and places at demo rates" pad={false}>
          <Table cols={cols} rows={s.campaigns} rowKey={(c) => c.id}
            onRow={(c) => { setIntent("marketing:perf", c.id); goTab("Marketing", "performance"); }} />
        </Card>
        <Card title="Overdue by age" actions={<Btn size="sm" onClick={() => goTab("Finance", "outstanding")}>Outstanding</Btn>}>
          <div className="fi-age" style={{ gridTemplateColumns: "minmax(0,1fr)" }}>
            {age.map((b) => (
              <div key={b.id}>
                <span>{b.label}</span>
                <b><Money v={b.amount} /></b>
                <em>{b.families} {b.families === 1 ? "family" : "families"}</em>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
