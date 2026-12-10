/* Settings for School Kids Aloud: the organisation, who can see what, the
   simulated integrations, what agents may and may not do, preferences with
   the demo reset, and the implementation roadmap. */
import { useState } from "react";
import "../settings/settings.css";
import { Btn, Card, Chip, PageHead, SectionHead } from "../../components/ui";
import { CENTRES, DEMO_DATE, SESSIONS, fmtDate } from "../seed";
import { ACCESS_MATRIX, ROLE_USER, resetDemo, toast, useSka, type Access } from "../store";
import { empName } from "../derive";
import { pauseAgent } from "../actions";
import { MATCH_RULES } from "../derive";
import { pickRole, ROLE_LABEL } from "../RoleSwitch";
import { Facts, Lock, ModuleTabs, Simulated, cls } from "../ui";
import { resolveQueueItem, setRule, testConnection } from "../settings/actions";
import type { Role } from "../types";

const TABS: [string, string][] = [
  ["organisation", "Organisation"], ["permissions", "Permissions"], ["integrations", "Integrations"],
  ["ai", "AI controls"], ["preferences", "Preferences"], ["roadmap", "Implementation roadmap"],
];

export default function SkaSettings(_: { tab: string }) {
  const [tab, setTab] = useState("organisation");
  return (
    <div className="sk-page st">
      <PageHead title="Settings" sub="School Kids Aloud, five centres and head office. Changes here are part of the demo and last in this browser." />
      <ModuleTabs tabs={TABS} value={tab} onPick={setTab} />
      <div key={tab} className="st-body">
        {tab === "organisation" && <Organisation />}
        {tab === "permissions" && <Permissions />}
        {tab === "integrations" && <Integrations />}
        {tab === "ai" && <AiControls />}
        {tab === "preferences" && <Preferences />}
        {tab === "roadmap" && <Roadmap />}
      </div>
    </div>
  );
}

/* ── organisation ──────────────────────────────────────────────────────── */
function Organisation() {
  return (
    <>
      <Card title="School Kids Aloud" meta="Afterschool, preschool and camps in Dublin 7 and Dublin 15">
        <Facts cols={3} items={[
          ["Head office", "64 Luttrellstown Way, Carpenterstown, Dublin 15, D15 V220"],
          ["Director", "Jade Singh"],
          ["Operations", "Laura Fitzpatrick"],
          ["Centres", "5"],
          ["Services", "Afterschool, Hour Club, Preschool (ECCE), holiday camps"],
          ["Demo date", fmtDate(DEMO_DATE, true) + " 2026, 14:25"],
        ]} />
      </Card>
      <SectionHead title="Centres and sessions" meta="Capacities are the January 2027 afterschool sessions; preschool is a separate session" />
      <div className="st-centres">
        {CENTRES.map((c) => {
          const ses = SESSIONS.filter((x) => x.centreId === c.id);
          return (
            <Card key={c.id} title={<span className="st-cname"><span className="sk-centre-dot" style={{ background: c.colour }} />{c.name}</span>} meta={c.full}>
              <Facts items={[
                ["Area", c.area],
                ["Centre manager", empName(c.managerId)],
                ["Hours", c.hours],
                ["Collects from", c.schools.join(", ")],
              ]} />
              <div className="st-sessions">
                {ses.map((x) => (
                  <div key={x.id}>
                    <span>{x.label}</span>
                    <span className="sk-num">{x.capacity} places</span>
                    <span className="sk-num">1 adult to {x.ratio}</span>
                  </div>
                ))}
              </div>
            </Card>
          );
        })}
      </div>
      <p className="st-caveat">Ratios are configured examples used to plan rotas and flag gaps. They must be confirmed against current regulations and each centre's registration; a calculated ratio alone does not show legal compliance.</p>
      <Card title="Waiting-list matching rules" meta="Used by the Capacity Planner to rank families. Staff approve every offer.">
        <ul className="st-rules">
          {MATCH_RULES.map((r) => <li key={r.id}><Chip tone={r.on ? "ok" : "neutral"}>{r.on ? "On" : "Off"}</Chip>{r.label}</li>)}
        </ul>
      </Card>
    </>
  );
}

/* ── permissions ───────────────────────────────────────────────────────── */
const ROLES: Role[] = ["executive", "manager", "admissions", "practitioner", "hr", "finance", "parent"];
const ACCESS_ROWS: [Access, string, string][] = [
  ["medical", "Medical and dietary", "Conditions, medication consent, allergies"],
  ["safeguarding", "Safeguarding and incidents", "Incident records, concerns, designated liaison notes"],
  ["finance", "Financial", "Balances, fees, NCS and ECCE references"],
  ["hr", "HR", "Vetting, contracts, leave reasons, training records"],
  ["admissions", "Admissions", "Enquiries, waiting lists, offers, registrations"],
  ["marketing", "Marketing", "Campaigns, audiences, consent lists"],
  ["workforce", "Workforce", "Rotas, cover, timesheets"],
  ["settings", "Settings", "Organisation, integrations, AI controls"],
];
function Permissions() {
  const s = useSka();
  const audit = s.log.filter((l) => l.text.startsWith("Viewed restricted")).slice(0, 10);
  return (
    <>
      <Card title="View the demo as" meta={`Now: ${ROLE_USER[s.role].name}, ${ROLE_USER[s.role].title}`}>
        <div className="sk-pills">
          {ROLES.map((r) => (
            <button key={r} type="button" className={cls(s.role === r && "is-on")} onClick={() => pickRole(r)}>{ROLE_LABEL[r]}</button>
          ))}
        </div>
        <p className="sk-muted" style={{ margin: "10px 0 0" }}>Each role sees its own centre and only the fields its access allows. Parent opens the portal; childcare staff opens the staff mobile view.</p>
      </Card>

      <SectionHead title="Field-level access" meta="Who can open restricted fields. Everyone else sees that a field exists, not what is in it." />
      <Card pad={false}>
        <div className="st-matrix" role="table">
          <div className="st-mrow is-head" role="row">
            <span>Information</span>
            {ROLES.map((r) => <span key={r} className={cls(s.role === r && "is-me")}>{ROLE_LABEL[r]}</span>)}
          </div>
          {ACCESS_ROWS.map(([k, label, what]) => (
            <div key={k} className="st-mrow" role="row">
              <span><b>{label}</b><small>{what}</small></span>
              {ROLES.map((r) => (
                <span key={r} className={cls("st-cell", ACCESS_MATRIX[k].includes(r) ? "is-yes" : "is-no", s.role === r && "is-me")} aria-label={ACCESS_MATRIX[k].includes(r) ? "Can open" : "Restricted"}>
                  {ACCESS_MATRIX[k].includes(r) ? "Open" : <Lock size={11} />}
                </span>
              ))}
            </div>
          ))}
        </div>
      </Card>
      <p className="st-caveat">Parents see their own family's record in the portal, including their own children's health details. Agents get the narrowest scope that does the job: no agent can read medical or safeguarding detail. The access model supports, and does not by itself establish, GDPR compliance.</p>

      <SectionHead title="Access log" meta="Each time a restricted field is opened, the person, field type and record are written here" />
      <Card>
        {audit.length === 0 && <p className="sk-muted" style={{ margin: 0 }}>No restricted fields opened in this session yet. Open a child record as a centre manager to see an entry.</p>}
        <div className="sk-list">
          {audit.map((l) => (
            <div key={l.id} className="sk-item">
              <div className="sk-item-main">
                <div className="sk-item-title">{l.who}</div>
                <div className="sk-item-sub">{l.text}{l.ref ? ", " + l.ref : ""}</div>
              </div>
              <span className="sk-muted">{l.at.slice(11, 16)}</span>
            </div>
          ))}
        </div>
      </Card>
    </>
  );
}

/* ── integrations ──────────────────────────────────────────────────────── */
function Integrations() {
  const s = useSka();
  return (
    <>
      <div className="sk-note" style={{ marginBottom: 14 }}>
        <b>Every connection here is simulated or still to be confirmed.</b> Nothing in this demo connects to a live service, sends a message or stores real personal information. Products School Kids Aloud uses today but has not named stay unnamed until discovery confirms what they can share.
      </div>
      <div className="st-ints">
        {s.integrations.map((i) => (
          <Card key={i.id} title={i.name} meta={i.kind}
            actions={i.status === "Simulated" ? <Simulated /> : <span className={"sk-tag " + (i.status === "Proposed" ? "is-prop" : "")}>{i.status}</span>}>
            <Facts items={[
              ["Direction", i.direction],
              ["Source of truth", i.truth],
              ["Last check", i.lastSync ? fmtDate(i.lastSync.slice(0, 10)) + " " + i.lastSync.slice(11, 16) : "Not connected"],
            ]} />
            <div className="st-map">
              {i.mapping.map(([a, b]) => (
                <div key={a}><span>{a}</span><span aria-hidden="true">to</span><span>{b}</span></div>
              ))}
            </div>
            <p className="sk-muted" style={{ margin: "10px 0 0", lineHeight: 1.5 }}>{i.note}</p>
            {i.queue.filter((q) => q.state === "review").map((q) => (
              <div key={q.id} className="sk-note is-warn" style={{ marginTop: 10 }}>
                {q.text}
                <div style={{ marginTop: 8 }}><Btn size="sm" onClick={() => resolveQueueItem(i.id, q.id)}>Mark reviewed</Btn></div>
              </div>
            ))}
            <div className="sk-row" style={{ marginTop: 12 }}>
              <Btn size="sm" onClick={() => testConnection(i.id)}>{i.status === "Simulated" ? "Test connection" : "Check status"}</Btn>
            </div>
          </Card>
        ))}
      </div>
      <p className="st-caveat">The sync rule for every connection: if a sync fails or two records disagree, the incoming change is held for review. Nothing is silently overwritten, discarded or merged.</p>
    </>
  );
}

/* ── AI controls ───────────────────────────────────────────────────────── */
const NEVER = [
  "Decide anything about a child's safety or wellbeing",
  "Decide admission eligibility or who gets a place",
  "Make safeguarding decisions or write safeguarding records",
  "Give, record or advise on medication",
  "Judge whether a member of staff is suitable",
  "Confirm where a child is, or that a child has been collected",
  "Merge records on a name or shared email alone",
];
function AiControls() {
  const s = useSka();
  const [rules, setRules] = useState<Record<string, boolean>>({
    "Send enquiry acknowledgements": true,
    "Confirm camp bookings when places are free": false,
    "Send policy reminders": true,
    "Send campaign emails": true,
  });
  const flip = (k: string) => {
    const on = !rules[k];
    setRules((r) => ({ ...r, [k]: on }));
    setRule(k, on);
  };
  return (
    <>
      <div className="st-tiers">
        <Card title="Agents may do on their own">
          <ul className="st-list">
            <li>Read the records in their scope and summarise them</li>
            <li>Draft emails, offers, welcome packs and reminders</li>
            <li>Rank waiting lists by the configured rules and show why</li>
            <li>Flag gaps: staffing, expiries, missing fields, possible duplicates</li>
          </ul>
        </Card>
        <Card title="Need a person to approve">
          <ul className="st-list is-toggles">
            {Object.keys(rules).map((k) => (
              <li key={k}>
                <span>{k}</span>
                <button type="button" role="switch" aria-checked={rules[k]} className={cls("st-switch", rules[k] && "is-on")} onClick={() => flip(k)}><span /></button>
              </li>
            ))}
            <li><span>Offer a place, assign cover, merge records</span><Lock size={12} /></li>
          </ul>
        </Card>
        <Card title="Never, whatever the setting">
          <ul className="st-list is-never">
            {NEVER.map((n) => <li key={n}><Lock size={11} /> {n}</li>)}
          </ul>
        </Card>
      </div>
      <SectionHead title="Agents" meta="Pausing an agent stops its drafts and flags. Nothing it already prepared is sent." />
      <div className="st-agents">
        {s.agents.map((a) => (
          <Card key={a.id} title={<span className="st-cname"><span className="sk-centre-dot" style={{ background: a.tint }} />{a.name}</span>} meta={a.role}
            actions={<Btn size="sm" variant={a.paused ? "primary" : "secondary"} onClick={() => { pauseAgent(a.id, !a.paused); toast((a.paused ? "Resumed " : "Paused ") + a.name, "info"); }}>{a.paused ? "Resume" : "Pause"}</Btn>}>
            <Facts items={[
              ["Can read", a.scope.join(", ")],
              ["Never", a.never.join(", ")],
            ]} />
            <div className="sk-row" style={{ marginTop: 10 }}>
              <Chip tone={a.paused ? "warn" : "ok"}>{a.paused ? "Paused" : "Working"}</Chip>
            </div>
          </Card>
        ))}
      </div>
    </>
  );
}

/* ── preferences ───────────────────────────────────────────────────────── */
function Preferences() {
  const [confirm, setConfirm] = useState(false);
  return (
    <div className="sk-grid is-2">
      <Card title="Appearance" meta="Light and dark in the School Kids Aloud blue">
        <p className="sk-muted" style={{ margin: 0, lineHeight: 1.55 }}>Use the sun and moon button in the top bar to switch between light and dark. The choice is kept for this session.</p>
      </Card>
      <Card title="Demo date" meta="Fixed so every figure reconciles">
        <p className="sk-muted" style={{ margin: 0, lineHeight: 1.55 }}>The demo always opens on Tuesday 15 December 2026 at 14:25. The clock moves on a minute with each action, so the activity log reads in order.</p>
      </Card>
      <Card title="Reset the demo" meta="Puts every record back to the starting data">
        <p className="sk-muted" style={{ margin: "0 0 12px", lineHeight: 1.55 }}>Clears enquiries you created, offers, bookings, approvals and the activity log in this browser. Nothing outside this browser is touched.</p>
        {!confirm ? (
          <Btn onClick={() => setConfirm(true)}>Reset demo data</Btn>
        ) : (
          <div className="sk-row">
            <Btn variant="danger" onClick={() => { resetDemo(); setConfirm(false); toast("Demo reset to the starting data."); window.setTimeout(() => window.location.reload(), 600); }}>Reset everything</Btn>
            <Btn variant="ghost" onClick={() => setConfirm(false)}>Keep my changes</Btn>
          </div>
        )}
      </Card>
      <Card title="About this demo" meta="All data is synthetic">
        <p className="sk-muted" style={{ margin: 0, lineHeight: 1.55 }}>Every family, child, employee and figure is fictional. Messages and payments are simulated. It shows how the system would work; it is not a statement of compliance.</p>
      </Card>
    </div>
  );
}

/* ── roadmap ───────────────────────────────────────────────────────────── */
const PHASES = [
  { n: 1, title: "Admissions core", sub: "One record from enquiry to first day",
    scope: ["Enquiry capture from the website form and Jotform", "Waiting lists with configured matching rules", "Offers, registration with reused details, onboarding steps", "Family, child and employee records with field-level access", "Parent communications from templates, sent from the existing mailbox once approved"],
    deps: ["Agreed field list for registration", "Mailbox and SharePoint access", "Export of current waiting lists"],
    decisions: ["Matching rules and who approves offers", "Which policies families acknowledge at registration", "Retention periods for enquiries that do not proceed"] },
  { n: 2, title: "Childcare operations and workforce", sub: "The afternoon, run from one place",
    scope: ["Attendance and school collections recorded by staff", "Rotas, cover, leave and timesheets", "Staff mobile workspace", "Compliance evidence: acknowledgements, training and vetting dates", "Daily care and incident records with restricted access"],
    deps: ["Discovery of the current childcare and workforce software", "Device plan for centres", "Configured ratios confirmed per centre"],
    decisions: ["Migrate from or sync with the current tools", "Who confirms cover and who signs off incidents", "Offline approach for collections"] },
  { n: 3, title: "Finance, marketing and the parent portal", sub: "Money and families, joined to the same records",
    scope: ["Family accounts, fees and NCS and ECCE reconciliation tasks", "Campaigns with consent and suppression built in", "Parent portal: today, camps, messages, account", "Camp booking with details reused"],
    deps: ["Current billing and payment process", "Consent records from existing lists", "Parent portal hosting and sign-in approach"],
    decisions: ["Payment provider, if any", "Which campaign channels to keep", "What families can change themselves"] },
];
function Roadmap() {
  return (
    <>
      <p className="dk-lede" style={{ marginBottom: 16 }}>Three phases, each usable on its own. Each phase starts with discovery on the tools it touches, and nothing goes live with real families until School Kids Aloud signs it off.</p>
      <div className="st-phases">
        {PHASES.map((p) => (
          <Card key={p.n} title={<span className="st-phase-title"><span className="st-phase-n">{p.n}</span>{p.title}</span>} meta={p.sub}>
            <h4 className="st-h4">Scope</h4>
            <ul className="st-list">{p.scope.map((x) => <li key={x}>{x}</li>)}</ul>
            <h4 className="st-h4">Depends on</h4>
            <ul className="st-list">{p.deps.map((x) => <li key={x}>{x}</li>)}</ul>
            <h4 className="st-h4">Decisions needed</h4>
            <ul className="st-list">{p.decisions.map((x) => <li key={x}>{x}</li>)}</ul>
          </Card>
        ))}
      </div>
    </>
  );
}
