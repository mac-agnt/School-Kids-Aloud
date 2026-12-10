/* Work › Automations and Work › Workflows.
   Automations: the eight rules, each with its trigger, conditions, actions and
   approval step, editable and test-runnable against a real demo record.
   Workflows: the connected journeys and where every family or shift is in them. */
import { useMemo, useState, type CSSProperties } from "react";
import { Btn, Card, Chip, Drawer, PageHead, SectionHead } from "../../components/ui";
import { useSka, type SkaState } from "../store";
import { goTab } from "../bridge";
import { DEMO_DATE, WEEK } from "../seed";
import { familyLabel, staffingExceptions } from "../derive";
import { RecordLink, Table, cls, type Col } from "../ui";
import { Face, RefLink, skaAgent, whenLabel } from "../agents/common";
import {
  APPROVERS, TRIGGERS, addAction, addCondition, approverOf, dryRun, removeCondition, removeStep, runsThisWeek, sampleFor,
  setApprover, setEnabled, setTrigger, testRun, type AutoX, type RunLine,
} from "../automations/actions";
import "../automations/automations.css";

export default function WorkAutomations({ tab }: { tab: string }) {
  return tab === "workflows" ? <Workflows /> : <Automations />;
}

/* ── automations ───────────────────────────────────────────────────────── */
function Automations() {
  const s = useSka();
  const [open, setOpen] = useState<string | null>(null);
  const list = s.automations as AutoX[];
  const on = list.filter((a) => a.enabled).length;
  const week = list.reduce((t, a) => t + runsThisWeek(a), 0);
  const held = list.filter((a) => a.steps.some((x) => x.kind === "approval")).length;

  const cols: Col<AutoX>[] = [
    {
      key: "name", label: "Automation", width: "2.2fr", sort: (a) => a.name,
      render: (a) => {
        const ag = skaAgent(s, a.agentId);
        return (
          <span className="sa-name">
            {ag && <Face agent={ag} size={22} />}
            <span>
              <b>{a.name}</b>
              <small>{a.trigger}</small>
            </span>
          </span>
        );
      },
    },
    { key: "steps", label: "Steps", width: ".6fr", num: true, sort: (a) => a.steps.length, render: (a) => a.steps.length },
    { key: "approval", label: "Approval", width: "1.2fr", sort: (a) => approverOf(a), render: (a) => <span className="sk-muted">{approverOf(a)}</span> },
    { key: "last", label: "Last run", width: ".9fr", sort: (a) => a.runs[0]?.at || "", render: (a) => (a.runs[0] ? whenLabel(a.runs[0].at, DEMO_DATE) : "Not yet") },
    { key: "week", label: "This week", width: ".7fr", num: true, sort: (a) => runsThisWeek(a), render: (a) => runsThisWeek(a) },
    {
      key: "on", label: "On", width: ".5fr", end: true,
      render: (a) => (
        <button
          type="button" role="switch" aria-checked={a.enabled} aria-label={(a.enabled ? "Pause " : "Enable ") + a.name}
          className={cls("sa-switch", a.enabled && "is-on")}
          onClick={(e) => { e.stopPropagation(); setEnabled(a.id, !a.enabled); }}
        />
      ),
    },
  ];

  const current = list.find((a) => a.id === open);
  return (
    <div className="sk-page">
      <PageHead
        title="Automations"
        sub={`${list.length} automations · ${on} on · ${week} runs this week · ${held} hold for a person`}
        actions={<Btn variant="primary" onClick={() => setOpen(list[0]?.id || null)}>Open the first</Btn>}
      />
      <p className="sa-lede">Each automation drafts and prepares. Anything about places, cover, merging records or sending to families waits for the person named in its approval step.</p>
      <Card pad={false} className="is-flush">
        <Table cols={cols} rows={list} rowKey={(a) => a.id} onRow={(a) => setOpen(a.id)} />
      </Card>
      <Drawer open={!!current} onClose={() => setOpen(null)} title={current?.name || ""} sub={current ? current.id + " · " + (current.enabled ? "On" : "Paused") : ""} width={620}>
        {current && <Editor a={current} />}
      </Drawer>
    </div>
  );
}

function Editor({ a }: { a: AutoX }) {
  const s = useSka();
  const [cond, setCond] = useState("");
  const [act, setAct] = useState("");
  const [run, setRun] = useState<RunLine[] | null>(null);
  const ag = skaAgent(s, a.agentId);
  const sample = sampleFor(s, a);
  const preview = useMemo(() => dryRun(s, a), [s, a]);
  const triggers = TRIGGERS.includes(a.trigger) ? TRIGGERS : [a.trigger, ...TRIGGERS];

  return (
    <div className="sa-editor">
      <div className="sa-ed-top">
        {ag && (
          <span className="sa-owner">
            <Face agent={ag} size={30} />
            <span>
              <b>{ag.name}</b>
              <small>Runs this automation{ag.paused ? ", paused" : ""}</small>
            </span>
          </span>
        )}
        <label className="sa-enable">
          <span>{a.enabled ? "On" : "Paused"}</span>
          <button type="button" role="switch" aria-checked={a.enabled} aria-label="Automation on" className={cls("sa-switch", a.enabled && "is-on")} onClick={() => setEnabled(a.id, !a.enabled)} />
        </label>
      </div>

      <section className="sa-block">
        <h4>When</h4>
        <select className="sk-input" value={a.trigger} onChange={(e) => setTrigger(a.id, e.target.value)} aria-label="Trigger">
          {triggers.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </section>

      <section className="sa-block">
        <h4>Only if</h4>
        <ul className="sa-rows">
          {a.conditions.map((c, i) => (
            <li key={i + c}>
              <span>{c}</span>
              <Btn size="sm" variant="ghost" onClick={() => removeCondition(a.id, i)} aria-label={"Remove condition " + c}>Remove</Btn>
            </li>
          ))}
          {!a.conditions.length && <li className="sk-muted">Runs every time the trigger fires.</li>}
        </ul>
        <form className="sa-add" onSubmit={(e) => { e.preventDefault(); if (cond.trim()) { addCondition(a.id, cond.trim()); setCond(""); } }}>
          <input className="sk-input" value={cond} onChange={(e) => setCond(e.target.value)} placeholder="Add a condition, e.g. Centre is Broombridge" aria-label="New condition" />
          <Btn size="sm" type="submit" disabled={!cond.trim()}>Add</Btn>
        </form>
      </section>

      <section className="sa-block">
        <h4>Then</h4>
        <ol className="sa-steps">
          {a.steps.map((st, i) => (
            <li key={i + st.text} className={"is-" + st.kind}>
              <span className="sa-step-n">{i + 1}</span>
              <span className="sa-step-t">
                {st.text}
                {st.kind !== "action" && <Chip tone={st.kind === "approval" ? "warn" : "info"}>{st.kind === "approval" ? "Approval" : "Check"}</Chip>}
              </span>
              <Btn size="sm" variant="ghost" onClick={() => removeStep(a.id, i)} aria-label={"Remove step " + (i + 1)}>Remove</Btn>
            </li>
          ))}
        </ol>
        <form className="sa-add" onSubmit={(e) => { e.preventDefault(); if (act.trim()) { addAction(a.id, act.trim()); setAct(""); } }}>
          <input className="sk-input" value={act} onChange={(e) => setAct(e.target.value)} placeholder="Add an action, e.g. Create a task for the centre manager" aria-label="New action" />
          <Btn size="sm" type="submit" disabled={!act.trim()}>Add</Btn>
        </form>
      </section>

      <section className="sa-block">
        <h4>Approval</h4>
        <select className="sk-input" value={approverOf(a)} onChange={(e) => setApprover(a.id, e.target.value)} aria-label="Who approves">
          {APPROVERS.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
        <p className="sk-muted sa-hint">Place offers, staff cover, record merges and anything to do with a child's safety, medication or collection always need a person, whatever is set here.</p>
      </section>

      <section className="sa-block">
        <div className="sk-row is-between">
          <h4>Test run</h4>
          <Btn size="sm" variant="primary" onClick={() => setRun(testRun(a.id, s))}>Run on sample record</Btn>
        </div>
        <p className="sk-muted sa-hint">
          Walks every step against {sample.ref ? <RefLink refId={sample.ref}>{sample.label}</RefLink> : sample.label}. Nothing is sent.
        </p>
        <ol className="sa-run">
          {(run || preview).map((l, i) => (
            <li key={i} className={cls(run && "is-live", "is-" + l.kind)} style={{ "--i": i } as CSSProperties}>
              <span className="sa-run-mark" aria-hidden="true">{l.kind === "approval" ? "⏸" : "✓"}</span>
              <span>
                <b>{l.text}</b>
                <small>{run ? l.out : "Not run yet"}</small>
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section className="sa-block">
        <h4>Run history</h4>
        <ul className="sa-history">
          {a.runs.slice(0, 8).map((r, i) => (
            <li key={i + r.at}>
              <span className="sk-num">{whenLabel(r.at, DEMO_DATE)}</span>
              <span>
                {r.result}
                {r.ref && <> · <RefLink refId={r.ref} /></>}
              </span>
              <Chip tone={r.ok ? "ok" : "warn"}>{r.ok ? "Done" : "Held"}</Chip>
            </li>
          ))}
          {!a.runs.length && <li className="sk-muted">No runs yet.</li>}
        </ul>
      </section>
    </div>
  );
}

/* ── workflows ─────────────────────────────────────────────────────────── */
type StageItem = { id: string; label: string; ref?: string };
type Stage = { key: string; label: string; count: number; items: StageItem[]; go: () => void; note?: string };

function journey(s: SkaState): Stage[] {
  const apps = (st: string[]) => s.applications.filter((a) => st.includes(a.stage));
  const famItem = (a: { id: string; familyId: string }) => ({ id: a.id, label: familyLabel(s, a.familyId), ref: a.id });
  const enq = apps(["new", "contacted"]).sort((a, b) => b.created.localeCompare(a.created));
  const wl = apps(["waitlist"]).sort((a, b) => (a.sibling === b.sibling ? a.created.localeCompare(b.created) : a.sibling ? -1 : 1));
  const off = apps(["offered"]);
  const reg = s.registrations.filter((r) => r.status !== "approved" && r.status !== "submitted");
  const alloc = s.registrations.filter((r) => r.status === "submitted");
  const onb = s.onboarding.filter((o) => !o.steps.firstday && s.enrolments.some((e) => e.childId === o.childId && e.status === "starting"));
  const first = s.enrolments.filter((e) => e.status === "starting" && e.start >= DEMO_DATE).sort((a, b) => a.start.localeCompare(b.start));
  return [
    { key: "enq", label: "Enquiry", count: enq.length, items: enq.map(famItem), go: () => goTab("Admissions", "enquiries") },
    { key: "wl", label: "Waiting list", count: wl.length, items: wl.map(famItem), go: () => goTab("Admissions", "waitlists") },
    { key: "off", label: "Place offer", count: off.length, items: off.map(famItem), go: () => goTab("Admissions", "offers") },
    { key: "reg", label: "Registration", count: reg.length, items: reg.map((r) => ({ id: r.id, label: familyLabel(s, r.familyId), ref: r.appId })), go: () => goTab("Admissions", "registration") },
    { key: "alloc", label: "Centre allocation", count: alloc.length, items: alloc.map((r) => ({ id: r.id, label: familyLabel(s, r.familyId), ref: r.appId })), go: () => goTab("Admissions", "registration"), note: "Submitted, waiting for review" },
    { key: "onb", label: "Onboarding", count: onb.length, items: onb.map((o) => ({ id: o.appId, label: familyLabel(s, s.children.find((c) => c.id === o.childId)?.familyId), ref: o.appId })), go: () => goTab("Admissions", "onboarding") },
    { key: "first", label: "First day", count: first.length, items: first.map((e) => ({ id: e.id, label: (s.children.find((c) => c.id === e.childId)?.first || "") + ", " + e.start.slice(8, 10) + "/" + e.start.slice(5, 7), ref: e.childId })), go: () => goTab("Admissions", "onboarding") },
  ];
}

function Workflows() {
  const s = useSka();
  const stages = journey(s);
  const gaps = staffingExceptions(s, WEEK);
  const sick = s.leave.filter((l) => l.kind === "Sick leave" && l.to >= DEMO_DATE);
  const covered = s.shifts.filter((x) => x.status === "cover" && x.date >= DEMO_DATE);
  const camps = s.campBookings;
  const inFlight = stages.slice(0, 6).reduce((t, x) => t + x.count, 0);

  const cover: Stage[] = [
    { key: "abs", label: "Absence recorded", count: sick.length, items: sick.map((l) => ({ id: l.id, label: (s.employees.find((e) => e.id === l.empId)?.first || "") + ", " + l.from.slice(8, 10) + "/" + l.from.slice(5, 7), ref: l.id })), go: () => goTab("People", "leave") },
    { key: "gap", label: "Coverage recalculated", count: gaps.length, items: gaps.map((g) => ({ id: g.centreId + g.date, label: g.staff + " of " + g.required + " staff, " + g.date.slice(8, 10) + "/" + g.date.slice(5, 7), ref: g.centreId })), go: () => goTab("People", "rotas"), note: "Against the configured staffing rule" },
    { key: "opt", label: "Cover options found", count: s.proposals.filter((p) => p.kind === "cover" && p.status === "pending").length, items: s.proposals.filter((p) => p.kind === "cover" && p.status === "pending").map((p) => ({ id: p.id, label: p.title })), go: () => goTab("People", "rotas") },
    { key: "conf", label: "Manager confirms", count: covered.length, items: covered.map((x) => ({ id: x.id, label: (s.employees.find((e) => e.id === x.empId)?.first || "") + " covering", ref: x.empId })), go: () => goTab("People", "rotas"), note: "Nobody is moved without it" },
  ];
  const camp: Stage[] = [
    { key: "req", label: "Requested", count: camps.filter((b) => b.status === "pending").length, items: camps.filter((b) => b.status === "pending").map((b) => ({ id: b.id, label: familyLabel(s, b.familyId), ref: b.familyId })), go: () => goTab("Childcare", "camps") },
    { key: "places", label: "Places checked", count: camps.filter((b) => b.status === "waitlist").length, items: camps.filter((b) => b.status === "waitlist").map((b) => ({ id: b.id, label: familyLabel(s, b.familyId), ref: b.familyId })), go: () => goTab("Childcare", "camps"), note: "On the camp waiting list" },
    { key: "conf", label: "Confirmed", count: camps.filter((b) => b.status === "confirmed").length, items: camps.filter((b) => b.status === "confirmed").slice(-6).reverse().map((b) => ({ id: b.id, label: familyLabel(s, b.familyId), ref: b.familyId })), go: () => goTab("Childcare", "camps") },
    { key: "paid", label: "Paid", count: camps.filter((b) => b.status === "confirmed" && b.paid).length, items: [], go: () => goTab("Finance", "accounts") },
  ];

  return (
    <div className="sk-page">
      <PageHead title="Workflows" sub={`${inFlight} families in the admissions journey · ${gaps.length} staffing gap${gaps.length === 1 ? "" : "s"} this week · ${camps.length} camp bookings`} />
      <p className="sa-lede">One record moves through each journey, so nobody types the same details twice. Press a stage to work on it.</p>

      <SectionHead title="Enquiry to first day" meta="Admissions, on one connected record" />
      <Flow stages={stages} />

      <SectionHead title="Staff absence to cover" meta="Workforce Coordinator proposes, the centre manager confirms" />
      <Flow stages={cover} />

      <SectionHead title="Camp booking to confirmation" meta="Details already on file are reused" />
      <Flow stages={camp} />
    </div>
  );
}

function Flow({ stages }: { stages: Stage[] }) {
  return (
    <div className="sa-flow" style={{ ["--n" as string]: String(stages.length) }}>
      {stages.map((st, i) => (
        <div key={st.key} className="sa-stage" style={{ "--i": i } as CSSProperties}>
          <button type="button" className="sa-stage-head" onClick={st.go} aria-label={"Open " + st.label}>
            <span className="sa-stage-label">{st.label}</span>
            <span className="sa-stage-n">{st.count}</span>
            {st.note && <small>{st.note}</small>}
          </button>
          <ul className="sa-stage-list">
            {st.items.slice(0, 4).map((it) => (
              <li key={it.id}>{it.ref ? (/^(FAM-|CH-|ENQ-|e-\d)/.test(it.ref) ? <RecordLink id={it.ref}>{it.label}</RecordLink> : <RefLink refId={it.ref}>{it.label}</RefLink>) : it.label}</li>
            ))}
            {st.items.length > 4 && (
              <li>
                <button type="button" className="sa-more" onClick={st.go}>{st.items.length - 4} more</button>
              </li>
            )}
            {!st.items.length && <li className="sk-muted">None right now</li>}
          </ul>
        </div>
      ))}
    </div>
  );
}

