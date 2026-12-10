/* Executive dashboard: what Jade decides. Places across the five centres,
   the pipeline that fills them, the decisions waiting for her, money in one
   line and the week's staffing exceptions. Deep blue identity. */
import { Btn, Card, Chip, PageHead, SectionHead } from "../../components/ui";
import { CENTRES, fmtDate } from "../seed";
import { toast, useSka } from "../store";
import { centrePlaces, centreName, childName, eur, funnel, groupPlaces, starters } from "../derive";
import { decideProposal } from "../actions";
import { goDashboard, goRecords, goTab } from "../bridge";
import { CENTRE_SHORT, PlacesBar, RecordLink, Restricted } from "../ui";
import { Figure, Spark, enquiriesByWeek, plural } from "./parts/charts";
import { capacityRows, moneySummary, weekGaps } from "./parts/metrics";
import type { Proposal } from "../types";

/** Where a decision is made: some approve here, some need the page that owns them. */
function decisionActs(p: Proposal) {
  const open = (label: string, fn: () => void) => <Btn size="sm" variant="primary" onClick={fn}>{label}</Btn>;
  switch (p.kind) {
    case "offer": return open("Review matches", () => goTab("Admissions", "waitlists"));
    case "cover": return open("Open rota", () => goTab("People", "rotas"));
    case "merge": return open("Review records", () => goRecords("linked"));
    default:
      return (
        <>
          <Btn size="sm" variant="primary" onClick={() => { decideProposal(p.id, true); toast("Approved: " + p.title); }}>Approve</Btn>
          <Btn size="sm" variant="ghost" onClick={() => { decideProposal(p.id, false); toast("Declined: " + p.title, "info"); }}>Decline</Btn>
        </>
      );
  }
}

export default function Executive(_: { tab: string }) {
  const s = useSka();
  const total = groupPlaces(s);
  const pre = centrePlaces(s, "luttrellstown", "preschool");
  const f = funnel(s);
  const pending = s.proposals.filter((p) => p.status === "pending");
  const gaps = weekGaps(s);
  const money = moneySummary(s);
  const start = starters(s);
  const weeks = enquiriesByWeek(s, 8);
  const agentName = (id: string) => s.agents.find((a) => a.id === id)?.name || "Agent";

  const steps: [string, number][] = [
    ["Enquiries", f.enquiries], ["Open", f.open], ["Waiting list", f.waitlist], ["Offer out", f.offered], ["Registering", f.registration], ["Enrolled from pipeline", f.enrolled],
  ];
  const top = Math.max(...steps.map((x) => x[1]), 1);

  return (
    <div className="sk-page dk is-exec">
      <PageHead
        title={<span className="dk-id">Executive</span>}
        sub={`Tuesday 15 December, 14:25. ${plural(pending.length, "decision")} waiting for you, ${total.available} January places free across five centres.`}
        actions={<Btn variant="primary" onClick={() => goDashboard("overview")}>All dashboards</Btn>}
      />

      <div className="dk-band is-accent">
        <div><Figure label="January places confirmed" value={`${total.confirmed} of ${total.capacity}`} note={Math.round(total.occupancy * 100) + "% occupancy, afterschool"} /></div>
        <div><Figure label="Reserved while offers are out" value={total.reserved} note={total.available + " available"} /></div>
        <div><Figure label="Open enquiries" value={f.open} note={f.newCount + " new, " + f.waitlist + " on waiting lists"} /></div>
        <div><Figure label="Decisions for you" value={pending.length} tone={pending.length ? "warn" : "ok"} note="From the agents, nothing acts until approved" /></div>
      </div>

      <div className="sk-grid is-main">
        <Card title="Places by centre, January 2027" meta="Afterschool sessions. Preschool is counted separately below."
          actions={<Btn size="sm" variant="ghost" onClick={() => goTab("Childcare", "centres")}>Centres</Btn>}>
          <div className="dk-cap">
            <div className="dk-cap-row is-head"><span>Centre</span><span /><span className="sk-num">Capacity</span><span className="sk-num">Confirmed</span><span className="sk-num">Available</span></div>
            {capacityRows(s).map(({ centre, p }) => (
              <div key={centre.id} className="dk-cap-row">
                <span className="dk-cap-name"><span className="sk-centre-dot" style={{ background: centre.colour }} /><span>{CENTRE_SHORT[centre.id]}</span></span>
                <PlacesBar capacity={p.capacity} confirmed={p.confirmed} reserved={p.reserved} />
                <span className="sk-num">{p.capacity}</span>
                <span className="sk-num">{p.confirmed}</span>
                <span className="sk-num" style={{ color: p.available ? "var(--ink)" : "var(--dim)" }}>{p.available}{p.reserved ? <small className="sk-muted"> +{p.reserved}r</small> : null}</span>
              </div>
            ))}
            <div className="dk-cap-row is-total">
              <span>Total</span><span /><span className="sk-num">{total.capacity}</span><span className="sk-num">{total.confirmed}</span><span className="sk-num">{total.available}</span>
            </div>
          </div>
          <div className="dk-legend">
            <span><i style={{ background: "var(--accent)" }} />Confirmed</span>
            <span><i style={{ background: "var(--sk-orange)" }} />Reserved by an offer</span>
            <span><i style={{ background: "var(--track)" }} />Available</span>
            <span>Preschool (ECCE), Luttrellstown: {pre.confirmed} of {pre.capacity} confirmed, {pre.available} available</span>
          </div>
        </Card>

        <Card title="Enquiry to enrolment" meta="Every application record, by where it is now">
          <div className="dk-funnel">
            {steps.map(([l, n], i) => (
              <div key={l} className="dk-step">
                <span className="dk-step-label">{l}</span>
                <span className="dk-step-bar" style={{ ["--s" as string]: String(Math.max(0.03, n / top)), ["--o" as string]: String(1 - i * 0.12) }} />
                <span className="dk-step-val">{n}</span>
              </div>
            ))}
          </div>
          <div className="sk-row is-between" style={{ marginTop: 16 }}>
            <span className="sk-muted">Enquiries a week, last eight weeks</span>
            <Spark values={weeks} w={140} />
          </div>
          <div className="sk-row" style={{ marginTop: 12 }}>
            <Btn size="sm" onClick={() => goDashboard("admissions")}>Admissions dashboard</Btn>
          </div>
        </Card>
      </div>

      <SectionHead title="Decisions waiting for you" meta={pending.length ? "Agents prepare, people decide" : "Nothing waiting"} />
      <Card>
        {pending.length === 0 && <p className="sk-muted" style={{ margin: 0 }}>All clear. New proposals land here as the agents raise them.</p>}
        {pending.map((p) => (
          <div key={p.id} className="dk-decision">
            <div className="dk-decision-main">
              <div className="dk-decision-title">{p.title}</div>
              <div className="dk-decision-detail">{p.detail}</div>
              <div className="dk-decision-by">Raised by {agentName(p.agentId)}{p.ref && /^(FAM-|CH-|ENQ-|e-)/.test(p.ref) ? <> on <RecordLink id={p.ref} muted /></> : null}</div>
            </div>
            <div className="dk-decision-acts">{decisionActs(p)}</div>
          </div>
        ))}
      </Card>

      <div className="sk-grid is-3" style={{ marginTop: 14 }}>
        <Card title="Money" meta="Fictional demo rates" actions={<Btn size="sm" variant="ghost" onClick={() => goDashboard("commercial")}>Commercial</Btn>}>
          <Restricted what="finance" refId="finance-summary" audit={false}>
            <div className="sk-grid is-2">
              <Figure label="Fees a week" value={eur(money.weekly)} note="Active enrolments" />
              <Figure label="Outstanding" value={eur(money.total)} tone={money.overdue.length ? "warn" : undefined} note={plural(money.owing.length, "family", "families") + ", " + money.overdue.length + " over three weeks"} />
            </div>
          </Restricted>
        </Card>
        <Card title="Staffing this week" meta="Against the configured ratio" actions={<Btn size="sm" variant="ghost" onClick={() => goDashboard("workforce")}>Workforce</Btn>}>
          {gaps.length === 0 && <p className="sk-muted" style={{ margin: 0 }}>Every session has the staff the configured ratio asks for.</p>}
          <div className="sk-list">
            {gaps.map((g) => (
              <div key={g.centreId + g.date} className="sk-item">
                <div className="sk-item-main">
                  <div className="sk-item-title">{centreName(g.centreId)}, {fmtDate(g.date, true)}</div>
                  <div className="sk-item-sub">{g.kids} children expected, {g.staff} staff where {g.required} are needed, {g.window}</div>
                </div>
                <Chip tone="bad">{g.required - g.staff} short</Chip>
              </div>
            ))}
          </div>
          <p className="sk-muted" style={{ margin: "10px 0 0" }}>A calculated ratio is a guide for the manager, not proof of compliance.</p>
        </Card>
        <Card title="Starting in January" meta={plural(start.length, "child", "children")}>
          <div className="sk-list">
            {start.slice(0, 6).map((e) => (
              <div key={e.id} className="sk-item">
                <div className="sk-item-main">
                  <div className="sk-item-title"><RecordLink id={e.childId}>{childName(s, e.childId)}</RecordLink></div>
                  <div className="sk-item-sub">{CENTRE_SHORT[e.centreId]}, {e.days.join(" ")}</div>
                </div>
                <span className="sk-muted">{fmtDate(e.start, true)}</span>
              </div>
            ))}
          </div>
          {start.length > 6 && <Btn size="sm" variant="ghost" onClick={() => goTab("Admissions", "onboarding")}>All {start.length} in onboarding</Btn>}
        </Card>
      </div>
      <p className="sk-muted" style={{ marginTop: 18 }}>Five centres: {CENTRES.map((c) => c.name).join(", ")}. All figures are from the demo records.</p>
    </div>
  );
}
