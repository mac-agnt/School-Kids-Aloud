/* Admissions dashboard: for Megan and Jade. Where every family is between
   enquiry and first day, what is slipping and where enquiries come from. Teal. */
import { Btn, Card, Chip, PageHead, SectionHead } from "../../components/ui";
import { CENTRES, DEMO_DATE, daysBetween, fmtDate } from "../seed";
import { useSka } from "../store";
import { app as appOf, awaitingFollowUp, childName, familyLabel, funnel, regProgress } from "../derive";
import { goTab } from "../bridge";
import { CENTRE_SHORT, RecordLink, stageLabel } from "../ui";
import { Bars, Columns, Figure, Ring, Spark, enquiriesByMonth, enquiriesByWeek, median, plural } from "./parts/charts";
import type { Application } from "../types";

export default function AdmissionsDash(_: { tab: string }) {
  const s = useSka();
  const f = funnel(s);
  const follow = awaitingFollowUp(s);
  const offers = s.offers.filter((o) => o.status === "reserved" || o.status === "sent").sort((a, b) => a.expires.localeCompare(b.expires));
  const regs = s.registrations.filter((r) => r.status !== "approved").map((r) => ({ r, p: regProgress(s, r) })).sort((a, b) => a.p.pct - b.p.pct);
  const wl = CENTRES.map((c) => ({ label: CENTRE_SHORT[c.id], value: s.applications.filter((a) => a.stage === "waitlist" && a.centreId === c.id).length }));
  const months = enquiriesByMonth(s, 6);

  const stages: Application["stage"][] = ["new", "contacted", "waitlist", "offered", "registration"];
  const ages = stages.map((st) => {
    const list = s.applications.filter((a) => a.stage === st);
    return { st, n: list.length, med: median(list.map((a) => daysBetween(a.created.slice(0, 10), DEMO_DATE))) };
  });

  const open = s.applications.filter((a) => ["new", "contacted", "waitlist"].includes(a.stage));
  const srcMap = new Map<string, number>();
  // An enquiry tied to a campaign counts to that campaign, whichever form it came through.
  open.forEach((a) => {
    const k = (a.campaignId && s.campaigns.find((c) => c.id === a.campaignId)?.name) || a.source;
    srcMap.set(k, (srcMap.get(k) || 0) + 1);
  });
  const sources = [...srcMap.entries()].filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);

  return (
    <div className="sk-page dk is-adm">
      <PageHead
        title={<span className="dk-id">Admissions</span>}
        sub={`${f.open} open enquiries, ${f.waitlist} on waiting lists, ${regs.length} registrations still to finish.`}
        actions={<Btn variant="primary" onClick={() => goTab("Admissions", "enquiries")}>Open enquiries</Btn>}
      />

      <div className="dk-band is-accent">
        <div><Figure label="Open enquiries" value={f.open} note={f.newCount + " new today and earlier"} /></div>
        <div><Figure label="Waiting list" value={f.waitlist} note="Across all centres and intakes" /></div>
        <div><Figure label="Offers out" value={offers.length} tone={offers.some((o) => daysBetween(DEMO_DATE, o.expires) <= 2) ? "warn" : undefined} note={offers.length ? "Next expires " + fmtDate(offers[0].expires, true) : "None out"} /></div>
        <div><Figure label="Follow-ups overdue" value={follow.length} tone={follow.length ? "warn" : "ok"} note="No contact for two working days" /></div>
      </div>

      <div className="sk-grid is-3">
        <Card title="Waiting list by centre" meta={`${f.waitlist} families`} actions={<Btn size="sm" variant="ghost" onClick={() => goTab("Admissions", "waitlists")}>Lists</Btn>}>
          <Columns items={wl} h={110} />
        </Card>
        <Card title="Enquiries by month" meta="Records created, last six months">
          <Columns items={months.map((m, i) => ({ ...m, tone: i === months.length - 1 ? undefined : "muted" }))} h={110} />
          <div className="sk-row is-between" style={{ marginTop: 10 }}>
            <span className="sk-muted">Weekly, last eight weeks</span>
            <Spark values={enquiriesByWeek(s, 8)} w={120} h={28} />
          </div>
        </Card>
        <Card title="Where open enquiries came from" meta={plural(open.length, "enquiry", "enquiries")} actions={<Btn size="sm" variant="ghost" onClick={() => goTab("Marketing", "performance")}>Campaigns</Btn>}>
          <Bars items={sources.map(([label, value]) => ({ label, value }))} />
        </Card>
      </div>

      <div className="sk-grid is-2" style={{ marginTop: 14 }}>
        <Card title="Offers out" meta="Each place is held until it expires" actions={<Btn size="sm" variant="ghost" onClick={() => goTab("Admissions", "offers")}>Offers</Btn>}>
          {offers.length === 0 && <p className="sk-muted" style={{ margin: 0 }}>No offers out right now.</p>}
          <div className="sk-list">
            {offers.map((o) => {
              const a = appOf(s, o.appId);
              const left = daysBetween(DEMO_DATE, o.expires);
              return (
                <div key={o.id} className="sk-item">
                  <div className="sk-item-main">
                    <div className="sk-item-title">{a ? <RecordLink id={a.id}>{childName(s, a.childId)}</RecordLink> : o.appId}</div>
                    <div className="sk-item-sub">{CENTRE_SHORT[o.centreId]}, {o.days.join(" ")}, {a?.intake}</div>
                  </div>
                  <Chip tone={left <= 2 ? "warn" : "neutral"}>{left <= 0 ? "Expires today" : left === 1 ? "1 day left" : left + " days left"}</Chip>
                </div>
              );
            })}
          </div>
        </Card>
        <Card title="Registrations to finish" meta={`${regs.length} outstanding, least complete first`} actions={<Btn size="sm" variant="ghost" onClick={() => goTab("Admissions", "registration")}>Registration</Btn>}>
          <div style={{ maxHeight: 330, overflowY: "auto", scrollbarWidth: "thin" }}>
            {regs.map(({ r, p }) => (
              <div key={r.id} className="dk-reg">
                <Ring value={p.pct} total={100} size={38} stroke={4} label={<small style={{ fontSize: 10 }}>{p.pct}</small>} />
                <div className="dk-reg-main">
                  <b><RecordLink id={r.appId}>{childName(s, r.childId)}</RecordLink></b>
                  <span>{familyLabel(s, r.familyId)}. {p.missing.length ? plural(p.missing.length, "field") + " missing" : "Fields complete"}, {p.policies.filter((x) => !x.ok).length} policies to acknowledge. {p.reused} reused from the enquiry.</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <SectionHead title="How long families wait at each step" meta="Median days since enquiry, for records at that step today" />
      <Card>
        <Bars items={ages.map((a) => ({ label: stageLabel(a.st) + " (" + a.n + ")", value: a.med }))} fmt={(n) => n + " d"} />
      </Card>

      <SectionHead title="Follow-ups overdue" meta={follow.length ? "Oldest contact first" : "All contacted within two working days"} />
      <Card pad={false}>
        <div className="sk-list" style={{ padding: "4px 20px" }}>
          {follow.length === 0 && <p className="sk-muted">Nothing overdue.</p>}
          {follow.sort((a, b) => a.lastContact.localeCompare(b.lastContact)).slice(0, 8).map((a) => (
            <div key={a.id} className="sk-item">
              <div className="sk-item-main">
                <div className="sk-item-title"><RecordLink id={a.id} /></div>
                <div className="sk-item-sub">{CENTRE_SHORT[a.centreId]}, {stageLabel(a.stage)}, last contact {fmtDate(a.lastContact, true)}</div>
              </div>
              <Btn size="sm" onClick={() => goTab("Admissions", "enquiries")}>Follow up</Btn>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
