/* The one record drawer every School Kids Aloud screen opens: a family, a
   child, an application (enquiry to first day) or an employee, each with
   its links, restricted fields and timeline. */
import { useEffect, useState, type ReactNode } from "react";
import { Btn, Chip, Drawer } from "../components/ui";
import { closeRecord, goRecords, goTab, openRecord, useOpenRecord } from "./bridge";
import { can, toast, useSka, type SkaState } from "./store";
import {
  app, appsOf, balanceOf, centreName, child, emp, eur, fam, guardiansOf, kidsOf, serviceLabel,
} from "./derive";
import { Facts, ModuleTabs, RecordLink, Restricted, RestrictedTag, StageChip, Steps, cls, fmtDay } from "./ui";
import { JOURNEY, NextStep, OnboardingPanel, Provenance, RegistrationPanel, journeyAt } from "./admissions/panels";
import { CAMPS, COLLECTION_GROUPS, DEMO_DATE, WEEK, fmtDate } from "./seed";
import "./admissions/admissions.css";

export default function RecordDrawer() {
  const { id, tab } = useOpenRecord();
  const s = useSka();
  const [t, setT] = useState(tab || "");
  useEffect(() => setT(tab || ""), [id, tab]);
  if (!id) return null;
  const kind = id.startsWith("FAM-") ? "family" : id.startsWith("CH-") ? "child" : id.startsWith("ENQ-") ? "app" : id.startsWith("e-") ? "emp" : "";
  let title: ReactNode = id;
  let sub: ReactNode = "";
  let body: ReactNode = <p className="sk-muted">No record with id {id}.</p>;
  if (kind === "family") {
    const f = fam(s, id);
    if (f) {
      title = f.name + " family";
      sub = [guardiansOf(s, f.id).map((g) => g.first).join(" and "), kidsOf(s, f.id).length + " " + (kidsOf(s, f.id).length === 1 ? "child" : "children"), f.address || "No address yet"].join(" · ");
      body = <FamilyView s={s} id={id} tab={t || "overview"} setTab={setT} />;
    }
  } else if (kind === "child") {
    const c = child(s, id);
    if (c) {
      title = c.first + " " + c.last;
      sub = [c.school, c.cls, c.centreId ? centreName(c.centreId) : "No centre yet"].filter(Boolean).join(" · ");
      body = <ChildView s={s} id={id} />;
    }
  } else if (kind === "app") {
    const a = app(s, id);
    if (a) {
      const c = child(s, a.childId);
      title = (c ? c.first + " " + c.last : id) + ", " + serviceLabel(a.service).toLowerCase();
      sub = id + " · " + centreName(a.centreId) + " · " + a.intake + " · " + a.days.join(" ");
      body = <AppView s={s} id={id} tab={t || "journey"} setTab={setT} />;
    }
  } else if (kind === "emp") {
    const e = emp(s, id);
    if (e) {
      title = e.first + " " + e.last;
      sub = e.role + " · " + centreName(e.centreId);
      body = <EmpView s={s} id={id} />;
    }
  }
  return (
    <Drawer open onClose={closeRecord} title={title} sub={sub} width={640}>
      <div className="ska-drawer">{body}</div>
    </Drawer>
  );
}

/* ── timeline: every log entry about this record or its parts ──────────── */
function Timeline({ s, refs, max = 14 }: { s: SkaState; refs: string[]; max?: number }) {
  const rows = s.log.filter((l) => l.ref && refs.includes(l.ref)).slice(0, max);
  if (!rows.length) return <p className="sk-muted">Nothing recorded yet.</p>;
  return (
    <ol className="ska-timeline">
      {rows.map((l) => (
        <li key={l.id} className={"is-" + l.kind}>
          <span className="ska-tl-dot" aria-hidden="true" />
          <div>
            <div className="ska-tl-text">{l.text}</div>
            <div className="sk-muted">{l.who} · {fmtDate(l.at.slice(0, 10))} {l.at.slice(11, 16)}</div>
          </div>
        </li>
      ))}
    </ol>
  );
}

function Sec({ title, children, action }: { title: ReactNode; children: ReactNode; action?: ReactNode }) {
  return (
    <section className="ska-sec">
      <div className="ska-sec-head">
        <h4>{title}</h4>
        {action}
      </div>
      {children}
    </section>
  );
}

/* ── family ────────────────────────────────────────────────────────────── */
function FamilyView({ s, id, tab, setTab }: { s: SkaState; id: string; tab: string; setTab: (t: string) => void }) {
  const f = fam(s, id)!;
  const gs = guardiansOf(s, id);
  const kids = kidsOf(s, id);
  const apps = appsOf(s, id);
  const enr = s.enrolments.filter((e) => e.familyId === id && e.status !== "ended");
  const comms = s.comms.filter((m) => m.familyId === id).slice(0, 8);
  const camps = s.campBookings.filter((b) => b.familyId === id);
  const dups = s.duplicates.filter((d) => d.status === "open" && (d.a === id || d.b === id));
  const refs = [id, ...kids.map((k) => k.id), ...apps.map((a) => a.id)];
  const pol = s.policies.find((p) => p.id === "POL-02")!;
  const ack = s.acks.find((a) => a.who === id && a.policyId === "POL-02");
  return (
    <>
      <ModuleTabs tabs={[["overview", "Overview"], ["messages", "Messages"], ["account", "Account"], ["timeline", "Timeline"]]} value={tab} onPick={setTab} />
      {dups.length > 0 && (
        <div className="sk-note is-warn">
          <b>Possible duplicate.</b> {dups[0].reason} Nothing has been merged.{" "}
          <button type="button" className="sk-link" onClick={() => { closeRecord(); goRecords("linked"); }}>Review in Linked records</button>
        </div>
      )}
      {tab === "overview" && (
        <>
          <Sec title="Parents and guardians">
            <div className="sk-list">
              {gs.map((g) => (
                <div key={g.id} className="sk-item">
                  <div className="sk-item-main">
                    <div className="sk-item-title">{g.first} {g.last} {g.primary && <Chip>Primary</Chip>}</div>
                    <div className="sk-item-sub">{g.relation} · {g.email} · {g.phone}</div>
                  </div>
                </div>
              ))}
            </div>
          </Sec>
          <Sec title="Children">
            <div className="sk-list">
              {kids.map((k) => {
                const e = enr.find((x) => x.childId === k.id);
                return (
                  <div key={k.id} className="sk-item">
                    <div className="sk-item-main">
                      <div className="sk-item-title"><RecordLink id={k.id} /></div>
                      <div className="sk-item-sub">
                        {k.school}, {k.cls} · {e ? centreName(e.centreId) + ", " + serviceLabel(e.service).toLowerCase() + ", " + e.days.join(" ") + (e.status === "starting" ? ", starts " + fmtDay(e.start) : "") : "Not enrolled"}
                      </div>
                    </div>
                    <Chip tone={k.status === "enrolled" ? "ok" : k.status === "starting" ? "accent" : "neutral"}>{k.status === "enrolled" ? "Enrolled" : k.status === "starting" ? "Starting" : k.status === "left" ? "Left" : "Prospective"}</Chip>
                  </div>
                );
              })}
            </div>
          </Sec>
          {apps.length > 0 && (
            <Sec title="Applications">
              <div className="sk-list">
                {apps.map((a) => (
                  <div key={a.id} className="sk-item">
                    <div className="sk-item-main">
                      <div className="sk-item-title"><RecordLink id={a.id} /></div>
                      <div className="sk-item-sub">{centreName(a.centreId)} · {serviceLabel(a.service)} · {a.intake} · via {a.source}</div>
                    </div>
                    <StageChip stage={a.stage} />
                  </div>
                ))}
              </div>
            </Sec>
          )}
          <Sec title="Policies and consent">
            <Facts items={[
              ["Collection Policy v" + pol.version, ack && ack.version >= pol.version ? "Acknowledged " + fmtDate(ack.at.slice(0, 10)) : <span className="ska-warn-text">Not acknowledged</span>],
              ["Marketing", f.suppressed ? "Suppressed" : f.marketingConsent ? "Consented" : "No consent: service messages only"],
              ["Source", f.source + ", since " + fmtDate(f.created)],
              ["Tags", f.tags.length ? f.tags.join(", ") : "None"],
            ]} />
          </Sec>
          {camps.length > 0 && (
            <Sec title="Camp bookings">
              <div className="sk-list">
                {camps.map((b) => {
                  const camp = CAMPS.find((c) => c.id === b.campId);
                  return (
                    <div key={b.id} className="sk-item">
                      <div className="sk-item-main">
                        <div className="sk-item-title">{camp?.title || b.campId}</div>
                        <div className="sk-item-sub">{child(s, b.childId)?.first} · {camp ? centreName(camp.centreId) : ""} · {b.details?.source === "portal" ? "Booked in parent portal" : "Booked by staff"}</div>
                      </div>
                      <Chip tone={b.status === "confirmed" ? "ok" : "neutral"}>{b.status}</Chip>
                    </div>
                  );
                })}
              </div>
            </Sec>
          )}
        </>
      )}
      {tab === "messages" && (
        <Sec title="Messages" action={<span className="sk-muted">Simulated, nothing leaves the demo</span>}>
          {comms.length === 0 && <p className="sk-muted">No messages yet.</p>}
          <div className="sk-list">
            {comms.map((m) => (
              <div key={m.id} className="sk-item">
                <div className="sk-item-main">
                  <div className="sk-item-title">{m.direction === "in" ? "From " + m.by : m.subject}</div>
                  <div className="sk-item-sub">{m.channel} · {fmtDate(m.at.slice(0, 10))} · {m.status}{m.kind === "marketing" ? " · marketing" : ""}</div>
                  <p className="ska-msg-body">{m.body.length > 220 ? m.body.slice(0, 220) + "…" : m.body}</p>
                </div>
              </div>
            ))}
          </div>
        </Sec>
      )}
      {tab === "account" && (
        <Sec title="Account" action={<RestrictedTag what="finance" />}>
          <Restricted what="finance" refId={id}>
            <AccountBlock s={s} id={id} />
          </Restricted>
        </Sec>
      )}
      {tab === "timeline" && <Sec title="Timeline"><Timeline s={s} refs={refs} max={30} /></Sec>}
    </>
  );
}
function AccountBlock({ s, id }: { s: SkaState; id: string }) {
  const lines = s.fees.filter((x) => x.familyId === id).slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 10);
  const bal = balanceOf(s, id);
  const funding = s.funding.filter((x) => x.familyId === id);
  return (
    <div>
      <div className="sk-row is-between ska-acc-head">
        <div>
          <div className="sk-muted">Balance</div>
          <div className={cls("sk-big", bal > 0 && "ska-warn-text")}>{eur(bal)}</div>
        </div>
        <Btn size="sm" onClick={() => { goTab("Finance", "accounts"); closeRecord(); }}>Open in Finance</Btn>
      </div>
      {funding.length > 0 && <p className="sk-muted">Funding: {funding.map((x) => x.scheme + " (" + x.status + ")").join(", ")}</p>}
      <div className="sk-list">
        {lines.map((l) => (
          <div key={l.id} className="sk-item">
            <div className="sk-item-main">
              <div className="sk-item-title">{l.kind}</div>
              <div className="sk-item-sub">{fmtDate(l.date)} · {l.ref}</div>
            </div>
            <span className="sk-num">{eur(l.amount)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── child ─────────────────────────────────────────────────────────────── */
function ChildView({ s, id }: { s: SkaState; id: string }) {
  const c = child(s, id)!;
  const f = fam(s, c.familyId);
  const e = s.enrolments.find((x) => x.childId === id && x.status !== "ended");
  const att = s.attendance.find((x) => x.childId === id && x.date === DEMO_DATE);
  const grp = COLLECTION_GROUPS.find((g) => g.childIds.includes(id));
  const apps = s.applications.filter((a) => a.childId === id);
  const incidents = s.incidents.filter((x) => x.childId === id);
  const age = Math.floor((new Date(DEMO_DATE).getTime() - new Date(c.dob).getTime()) / (365.25 * 864e5));
  return (
    <>
      <Sec title="Profile">
        <Facts items={[
          ["Family", f ? <RecordLink id={f.id} /> : "None"],
          ["Age", age + " (born " + fmtDate(c.dob) + ")"],
          ["School and class", c.school + ", " + c.cls],
          ["Place", e ? centreName(e.centreId) + ", " + serviceLabel(e.service).toLowerCase() + ", " + e.days.join(" ") : "No place yet"],
          ["Collection group", grp ? grp.school + " at " + grp.time + " (" + grp.walk + ")" : e?.service === "preschool" ? "Preschool drop-off" : "None"],
          ["Today", att ? ({ expected: "Expected", in: "Checked in by staff at " + att.inAt, out: "Collected at " + att.outAt + " by " + att.collector, absent: "Absent: " + (att.reason || "reported") }[att.state]) : e?.days.includes("Tue") ? "Expected" : "Not due today"],
          ["Photo consent", c.photoConsent ? "Yes" : "No"],
        ]} />
        <p className="sk-muted ska-gap">Attendance and collection are recorded by staff. Pulse never infers where a child is.</p>
      </Sec>
      <Sec title="Health and care" action={<RestrictedTag what="medical" />}>
        <Restricted what="medical" refId={id}>
          <Facts items={[
            ["Medical", c.medical || "None recorded"],
            ["Dietary", c.dietary || "None recorded"],
            ["Additional needs", c.needs || "None recorded"],
            ["Last confirmed by family", c.medicalConfirmed ? fmtDate(c.medicalConfirmed) : "Not yet"],
          ]} />
        </Restricted>
      </Sec>
      <Sec title="Who can collect">
        <div className="sk-list">
          {c.collectors.map((x, i) => (
            <div key={i} className="sk-item">
              <div className="sk-item-main">
                <div className="sk-item-title">{x.name}</div>
                <div className="sk-item-sub">{x.relation}{x.phone ? " · " + x.phone : ""}</div>
              </div>
              <Chip tone={x.verified ? "ok" : "warn"}>{x.verified ? "Verified" : "Needs verifying"}</Chip>
            </div>
          ))}
        </div>
        {c.emergency[0] && <p className="sk-muted">Emergency contact: {c.emergency[0].name}, {c.emergency[0].relation}, {c.emergency[0].phone}</p>}
      </Sec>
      {incidents.length > 0 && (
        <Sec title="Incidents" action={<RestrictedTag what="safeguarding" />}>
          <Restricted what="medical" refId={id}>
            <div className="sk-list">
              {incidents.map((x) => (
                <div key={x.id} className="sk-item">
                  <div className="sk-item-main">
                    <div className="sk-item-title">{x.kind}: {x.summary}</div>
                    <div className="sk-item-sub">{fmtDate(x.date)} · {centreName(x.centreId)} · {x.parentInformed ? "Parent informed" : "Parent not yet informed"} · {x.status}</div>
                  </div>
                </div>
              ))}
            </div>
          </Restricted>
        </Sec>
      )}
      {apps.length > 0 && (
        <Sec title="Applications">
          {apps.map((a) => <div key={a.id} className="sk-item"><div className="sk-item-main"><RecordLink id={a.id} /></div><StageChip stage={a.stage} /></div>)}
        </Sec>
      )}
      <Sec title="Timeline"><Timeline s={s} refs={[id, ...apps.map((a) => a.id)]} /></Sec>
    </>
  );
}

/* ── application ───────────────────────────────────────────────────────── */
function AppView({ s, id, tab, setTab }: { s: SkaState; id: string; tab: string; setTab: (t: string) => void }) {
  const a = app(s, id)!;
  const reg = s.registrations.find((r) => r.appId === id);
  const at = journeyAt(s, a);
  const g = s.guardians.find((x) => x.id === a.guardianId);
  const tabs: [string, string][] = [["journey", "Journey"], ["submission", "As submitted"]];
  if (reg) tabs.push(["registration", "Registration"]);
  if (s.onboarding.find((o) => o.appId === id)) tabs.push(["onboarding", "Onboarding"]);
  tabs.push(["timeline", "Timeline"]);
  return (
    <>
      <div className="ska-app-head">
        <StageChip stage={a.stage} />
        <span className="sk-muted">
          <RecordLink id={a.childId} /> · <RecordLink id={a.familyId} /> · {g ? g.first + " " + g.last + ", " + g.phone : ""}
        </span>
      </div>
      <Steps steps={JOURNEY} at={at} />
      <ModuleTabs tabs={tabs} value={tabs.some((t) => t[0] === tab) ? tab : "journey"} onPick={setTab} />
      {tab === "journey" && (
        <>
          <Sec title="Next step"><NextStep appId={id} /></Sec>
          <Sec title="Details">
            <Facts items={[
              ["Centre", centreName(a.centreId)],
              ["Service", serviceLabel(a.service)],
              ["Intake and start", a.intake + ", from " + fmtDate(a.start)],
              ["Days", a.days.join(", ")],
              ["Source", a.source + (a.campaignId ? " (" + (s.campaigns.find((c) => c.id === a.campaignId)?.name || a.campaignId) + ")" : "")],
              ["Sibling enrolled", a.sibling ? "Yes" : "No"],
              ["Assigned to", emp(s, a.assigneeId) ? <RecordLink id={a.assigneeId} /> : "Unassigned"],
              ["Last contact", fmtDate(a.lastContact)],
            ]} />
            {a.notes && <p className="ska-msg-body">“{a.notes}”</p>}
          </Sec>
        </>
      )}
      {tab === "submission" && <Sec title="Submission"><Provenance appId={id} /></Sec>}
      {tab === "registration" && reg && <Sec title="Registration"><RegistrationPanel regId={reg.id} /></Sec>}
      {tab === "onboarding" && <Sec title="Onboarding"><OnboardingPanel appId={id} /></Sec>}
      {tab === "timeline" && <Sec title="Timeline"><Timeline s={s} refs={[id, a.familyId, a.childId]} max={30} /></Sec>}
    </>
  );
}

/* ── employee ──────────────────────────────────────────────────────────── */
function EmpView({ s, id }: { s: SkaState; id: string }) {
  const e = emp(s, id)!;
  const shifts = s.shifts.filter((x) => x.empId === id && WEEK.includes(x.date));
  const leave = s.leave.filter((x) => x.empId === id);
  const hr = can("hr", s.role) || can("workforce", s.role);
  return (
    <>
      <Sec title="Role">
        <Facts items={[
          ["Centre", centreName(e.centreId)],
          ["Role", e.role],
          ["Qualification", e.level],
          ["Started", fmtDate(e.start)],
          ["Usual days", e.availability.join(", ")],
          ["Contact", e.phone],
        ]} />
      </Sec>
      <Sec title="Vetting and training" action={<RestrictedTag what="hr" />}>
        {hr ? (
          <Restricted what={can("hr", s.role) ? "hr" : "workforce"} refId={id}>
            <Facts items={[
              ["Garda vetting", e.garda.status + ", " + fmtDate(e.garda.date)],
              ["First aid expires", fmtDate(e.firstAid)],
              ["Children First", fmtDate(e.childrenFirst)],
              ["Manual handling", fmtDate(e.manualHandling)],
              ["Contracted hours", e.hours + " a week"],
              ["Leave left", e.leaveLeft + " days"],
            ]} />
          </Restricted>
        ) : (
          <Restricted what="hr" refId={id}>{null}</Restricted>
        )}
      </Sec>
      <Sec title="This week" action={<Btn size="sm" variant="ghost" onClick={() => { closeRecord(); goTab("People", "rotas"); }}>Open rota</Btn>}>
        {shifts.length === 0 && <p className="sk-muted">No shifts this week.</p>}
        <div className="sk-list">
          {shifts.map((x) => (
            <div key={x.id} className="sk-item">
              <div className="sk-item-main">
                <div className="sk-item-title">{fmtDay(x.date)} · {x.start} to {x.end}</div>
                <div className="sk-item-sub">{centreName(x.centreId)}{x.coverFor ? " · cover for " + (emp(s, x.coverFor)?.first || "") : ""}</div>
              </div>
              <Chip tone={x.status === "absent" ? "warn" : x.status === "cover" ? "accent" : "neutral"}>{x.status === "absent" ? "Absent" : x.status === "cover" ? "Cover" : "Rostered"}</Chip>
            </div>
          ))}
        </div>
      </Sec>
      {leave.length > 0 && (
        <Sec title="Leave">
          {leave.map((l) => (
            <div key={l.id} className="sk-item">
              <div className="sk-item-main">
                <div className="sk-item-title">{l.kind}</div>
                <div className="sk-item-sub">{fmtDate(l.from)} to {fmtDate(l.to)}{hr ? " · " + l.note : ""}</div>
              </div>
              <Chip tone={l.status === "approved" ? "ok" : l.status === "pending" ? "warn" : "neutral"}>{l.status}</Chip>
            </div>
          ))}
        </Sec>
      )}
      <Sec title="Timeline"><Timeline s={s} refs={[id]} /></Sec>
    </>
  );
}

// Re-exported so lists can open the drawer without importing bridge.
export { openRecord, toast };
