/* Compliance: evidence and gaps, never a verdict. Policy acknowledgements by
   version, training and vetting dates, open incident follow-ups and medical
   information that families have not confirmed in a year. Pink identity. */
import { Btn, Card, Chip, PageHead, SectionHead } from "../../components/ui";
import { CENTRES, fmtDate } from "../seed";
import { toast, update, log, actor, nowIso, nextId, useSka } from "../store";
import { centreName, emp } from "../derive";
import { goTab } from "../bridge";
import { CENTRE_SHORT, RecordLink, Restricted } from "../ui";
import { Bars, Figure, Ring, plural } from "./parts/charts";
import { complianceSummary } from "./parts/metrics";

/** Prepare (not send) a reminder to everyone who has not acknowledged a policy. */
function queueReminders(policyId: string, title: string, n: number) {
  update((d) => {
    d.tasks.unshift({ id: nextId(d, "TSK"), title: `Send ${title} reminder to ${n}`, centreId: "head", ref: policyId, assignee: "e-04", due: nowIso(d).slice(0, 10), source: actor(d), done: false });
    log(d, { who: actor(d), kind: "team", text: `Prepared reminders for ${n} who have not acknowledged ${title}. Held for approval before anything is sent.`, ref: policyId });
  });
  toast(`Reminders prepared for ${n}. Nothing is sent until someone approves them.`);
}

export default function Compliance(_: { tab: string }) {
  const s = useSka();
  const c = complianceSummary(s);
  const famGaps = c.famPols.filter((g) => g.missing.length).sort((a, b) => b.missing.length - a.missing.length);
  const staffPols = c.pols.filter((g) => g.policy.audience === "staff" || g.policy.audience === "both");
  const medByCentre = CENTRES.map((x) => ({ label: CENTRE_SHORT[x.id], value: c.medicalOld.filter((k) => k.centreId === x.id).length }));
  const bad = c.flags.filter((f) => f.tone === "bad");

  return (
    <div className="sk-page dk is-comp">
      <PageHead
        title={<span className="dk-id">Compliance</span>}
        sub={`${plural(c.collection?.missing.length || 0, "family", "families")} still to acknowledge the new Collection Policy, ${plural(c.flags.length, "staff date")} due in the next 60 days.`}
        actions={<Btn variant="primary" onClick={() => goTab("Childcare", "compliance")}>Evidence by centre</Btn>}
      />

      <div className="dk-band is-accent">
        <div><Figure label="Acknowledgements outstanding" value={c.ackMissing} tone={c.ackMissing ? "warn" : "ok"} note="Families and staff, current versions" /></div>
        <div><Figure label="Training and vetting dates" value={c.flags.length} tone={bad.length ? "bad" : c.flags.length ? "warn" : "ok"} note={bad.length + " due within three weeks or overdue"} /></div>
        <div><Figure label="Incidents open for follow-up" value={c.incidentsOpen.length} note="Detail restricted" /></div>
        <div><Figure label="Medical info over a year old" value={c.medicalOld.length} tone={c.medicalOld.length ? "warn" : "ok"} note={`of ${c.kids.length} children`} /></div>
      </div>

      <SectionHead title="Family policy acknowledgements" meta="By current version. A change to a policy resets who has read it." />
      <div className="dk-policies">
        {c.famPols.map((g) => (
          <div key={g.policy.id} className={"dk-policy" + (g.missing.length ? " is-gap" : "")}>
            <Ring value={g.done} total={g.audience} size={52} stroke={5} />
            <div className="dk-policy-main">
              <b>{g.policy.title}</b>
              <span>v{g.policy.version}, {g.done} of {g.audience}{g.missing.length ? ", " + g.missing.length + " to go" : ""}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="sk-grid is-2" style={{ marginTop: 14 }}>
        <Card title="Families to remind" meta="Largest gaps first">
          {famGaps.length === 0 && <p className="sk-muted" style={{ margin: 0 }}>Every family has acknowledged every current policy.</p>}
          <div className="sk-list">
            {famGaps.map((g) => (
              <div key={g.policy.id} className="sk-item">
                <div className="sk-item-main">
                  <div className="sk-item-title">{g.policy.title} v{g.policy.version}</div>
                  <div className="sk-item-sub">
                    {g.missing.slice(0, 3).map((id, i) => <span key={id}>{i ? ", " : ""}<RecordLink id={id} muted /></span>)}
                    {g.missing.length > 3 ? ` and ${g.missing.length - 3} more` : ""}. Updated {fmtDate(g.policy.updated)}: {g.policy.history[0]?.note}.
                  </div>
                </div>
                <Btn size="sm" variant="primary" onClick={() => queueReminders(g.policy.id, g.policy.title, g.missing.length)}>Prepare reminders</Btn>
              </div>
            ))}
          </div>
        </Card>
        <Card title="Staff policies" meta="Read and signed by current version">
          <div className="sk-list">
            {staffPols.map((g) => {
              const staffMissing = g.missing.filter((id) => id.startsWith("e-"));
              const staffTotal = s.employees.length;
              return (
                <div key={g.policy.id} className="sk-item">
                  <Ring value={staffTotal - staffMissing.length} total={staffTotal} size={38} stroke={4} label={<small style={{ fontSize: 10 }}>{staffTotal - staffMissing.length}</small>} />
                  <div className="sk-item-main">
                    <div className="sk-item-title">{g.policy.title} v{g.policy.version}</div>
                    <div className="sk-item-sub">{staffMissing.length ? staffMissing.map((id) => { const e = emp(s, id); return e ? e.first + " " + e.last : id; }).join(", ") + " still to read it" : "All staff have read it"}</div>
                  </div>
                  {staffMissing.length > 0 && <Btn size="sm" onClick={() => queueReminders(g.policy.id, g.policy.title, staffMissing.length)}>Remind</Btn>}
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      <div className="sk-grid is-2" style={{ marginTop: 14 }}>
        <Card title="Training and vetting" meta="Next 60 days, soonest first" actions={<Btn size="sm" variant="ghost" onClick={() => goTab("People", "training")}>Training</Btn>}>
          <Restricted what="hr" refId="training-dates" audit={false}>
            <div className="sk-list">
              {c.flags.slice().sort((a, b) => a.date.localeCompare(b.date)).map((f) => {
                const e = emp(s, f.empId);
                return (
                  <div key={f.empId + f.what} className="sk-item">
                    <div className="sk-item-main">
                      <div className="sk-item-title"><RecordLink id={f.empId} /></div>
                      <div className="sk-item-sub">{f.what}, {fmtDate(f.date)}. {e ? centreName(e.centreId) : ""}</div>
                    </div>
                    <Chip tone={f.tone}>{f.tone === "bad" ? "Act now" : "Plan"}</Chip>
                  </div>
                );
              })}
            </div>
          </Restricted>
        </Card>
        <Card title="Medical information to reconfirm" meta="Families asked once a year; counts by centre" actions={<Btn size="sm" variant="ghost" onClick={() => goTab("Records", "children")}>Children</Btn>}>
          <Bars items={medByCentre} />
          <p className="sk-muted" style={{ margin: "12px 0 0" }}>The details stay restricted to centre managers and practitioners. The Parent Communications agent can draft the request; staff approve it.</p>
        </Card>
      </div>

      <SectionHead title="Incidents awaiting follow-up" meta={plural(c.incidentsOpen.length, "open record")} />
      <Card>
        <div className="sk-list">
          {c.incidentsOpen.map((i) => (
            <div key={i.id} className="sk-item">
              <div className="sk-item-main">
                <div className="sk-item-title">{i.id}, {i.kind}, {centreName(i.centreId)}</div>
                <div className="sk-item-sub">
                  <Restricted what="safeguarding" refId={i.id} inline>{i.summary}</Restricted>
                </div>
              </div>
              <span className="sk-muted">{fmtDate(i.date, true)}, parent {i.parentInformed ? "informed" : "not yet informed"}</span>
            </div>
          ))}
          {c.incidentsOpen.length === 0 && <p className="sk-muted" style={{ margin: 0 }}>No open incident records.</p>}
        </div>
      </Card>

      <div className="dk-caveat">
        <b>What this shows and what it does not.</b> These are records and dates kept in Pulse to help managers prepare evidence. They support, and do not prove, compliance with Tusla requirements or GDPR. A calculated ratio or a complete list is not a compliance verdict; the provider and its advisers make that judgement.
      </div>
    </div>
  );
}
