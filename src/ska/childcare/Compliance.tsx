/* Compliance: staffing against the configured ratio, policy acknowledgements
   and training expiry. Numbers support a manager's judgement; they do not
   prove compliance with any regulation. */
import { useState } from "react";
import { Btn, Card, Chip, SectionHead, Stat } from "../../components/ui";
import { CENTRES, DEMO_DATE, WEEK, centreById, dayOf, fmtDate } from "../seed";
import { useSka } from "../store";
import { SLOTS, ackGaps, coverage, staffingExceptions, trainingFlags } from "../derive";
import { goTab, setIntent } from "../bridge";
import { Pills, RecordLink, Table, cls } from "../ui";
import type { CentreId } from "../types";
import { flagCoverage, remindPolicy, trainingTask } from "./actions";
import { CentreDot, RATIO_CAVEAT } from "./shared";

export default function Compliance() {
  const s = useSka();
  const [date, setDate] = useState<string>("2026-12-16");
  const centres = CENTRES.filter((c) => s.centre === "all" || c.id === s.centre);
  const ex = staffingExceptions(s, WEEK.filter((d) => d >= DEMO_DATE)).filter((x) => s.centre === "all" || x.centreId === s.centre);
  const fams = s.policies.filter((p) => p.audience !== "staff" && p.service !== "camp").map((p) => ackGaps(s, p.id)).filter((g) => g.audience > 0);
  const staff = s.policies.filter((p) => p.audience !== "families").map((p) => ackGaps(s, p.id));
  const flags = trainingFlags(s).filter((f) => {
    const e = s.employees.find((x) => x.id === f.empId);
    return s.centre === "all" || e?.centreId === s.centre;
  });
  const openTask = (ref: string, prefix: string) => s.tasks.some((t) => t.ref === ref && !t.done && t.title.startsWith(prefix));
  const pending = (policyId: string) => s.proposals.some((p) => p.kind === "policy" && p.ref === policyId && p.status === "pending");

  return (
    <>
      <div className="sk-note cc-caveat">{RATIO_CAVEAT}</div>

      <div className="cc-strip">
        <Stat label="Staffing alerts this week" value={ex.length} tone={ex.length ? "warn" : "ok"} note={ex.length ? "From the rota and configured ratios" : "All centres within the configured rule"} />
        <Stat label="Collection Policy v4 to acknowledge" value={ackGaps(s, "POL-02").missing.length} note="Families, changed 1 December" tone={ackGaps(s, "POL-02").missing.length ? "warn" : "ok"} />
        <Stat label="Staff policies to read" value={staff.reduce((t, g) => t + g.missing.length, 0)} />
        <Stat label="Training and vetting to renew" value={flags.length} note="Within 60 days" />
      </div>

      {ex.length > 0 && (
        <div className="cc-alerts">
          {ex.map((x) => {
            const cov = coverage(s, x.centreId, x.date);
            const worst = cov.gaps.reduce((a, b) => (b.required - b.staff > a.required - a.staff ? b : a));
            return (
              <div key={x.centreId + x.date} className="cc-exception">
                <div className="cc-exception-main">
                  <Chip tone="warn">Below configured rule</Chip>
                  <p>
                    <b>{centreById(x.centreId)?.name}, {fmtDate(x.date, true)}:</b> {x.kids} children expected and {worst.staff} staff on from {worst.t}. The configured ratio of 1 to {cov.ratio} needs {worst.required}, {x.window}.
                  </p>
                </div>
                <div className="sk-row">
                  <Btn size="sm" variant="ghost" onClick={() => flagCoverage(x.centreId, x.date, centreById(x.centreId)!.name + " " + fmtDate(x.date, true) + ", " + worst.staff + " of " + worst.required)}>Flag to manager</Btn>
                  <Btn size="sm" variant="primary" onClick={() => { setIntent("people:cover", { centreId: x.centreId, date: x.date }); goTab("People", "rotas"); }}>Review cover</Btn>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <SectionHead
        title="Staff on against the configured ratio"
        meta="Each cell shows staff on, then the number the ratio needs for the children usually in by then"
        actions={<Pills<string> value={date} onPick={setDate} items={WEEK.map((d) => [d, dayOf(d) + " " + fmtDate(d).split(" ")[0] + (d === DEMO_DATE ? " (today)" : "")])} />}
      />
      <Card pad={false}>
        <div className="cc-cov" style={{ ["--n" as string]: String(SLOTS.length) }}>
          <div className="cc-cov-row is-head">
            <span>Centre</span>
            {SLOTS.map((t) => <span key={t} className="sk-num">{t}</span>)}
          </div>
          {centres.map((c) => {
            const cov = coverage(s, c.id as CentreId, date);
            return (
              <div key={c.id} className="cc-cov-row">
                <span className="cc-cov-name">
                  <CentreDot id={c.id} />
                  <span><b>{c.name}</b><small>{cov.kids} children · 1 to {cov.ratio}</small></span>
                </span>
                {cov.slots.map((x) => (
                  <span key={x.t} className={cls("cc-cov-cell", x.short && "is-short", x.children === 0 && "is-empty")} title={x.children + " children, " + x.staff + " staff, " + x.required + " needed"}>
                    {x.children === 0 ? "" : <><b>{x.staff}</b><small>of {x.required}</small></>}
                  </span>
                ))}
              </div>
            );
          })}
        </div>
      </Card>

      <div className="sk-grid is-2" style={{ marginTop: 18 }}>
        <Card title="Family policy acknowledgements" meta="Families with a current place" pad={false}>
          <Table
            rows={fams}
            rowKey={(g) => g.policy.id}
            cols={[
              { key: "p", label: "Policy", width: "2fr", render: (g) => <span>{g.policy.title} <span className="sk-muted">v{g.policy.version}</span></span> },
              { key: "d", label: "Acknowledged", width: "1fr", num: true, render: (g) => g.done + " of " + g.audience },
              { key: "a", label: "", width: "1.3fr", end: true, render: (g) => g.missing.length === 0 ? <Chip tone="ok">All read</Chip> : pending(g.policy.id) ? <Chip tone="info">Reminder awaiting approval</Chip> : <Btn size="sm" onClick={() => remindPolicy(g.policy.id, g.missing.length)}>Remind {g.missing.length}</Btn> },
            ]}
          />
        </Card>
        <Card title="Staff policy acknowledgements" pad={false}>
          <Table
            rows={staff}
            rowKey={(g) => g.policy.id}
            cols={[
              { key: "p", label: "Policy", width: "2fr", render: (g) => <span>{g.policy.title} <span className="sk-muted">v{g.policy.version}</span></span> },
              { key: "d", label: "Read", width: "1fr", num: true, render: (g) => g.done + " of " + g.audience },
              { key: "a", label: "", width: "1.6fr", end: true, render: (g) => g.missing.length === 0 ? <Chip tone="ok">All read</Chip> : (
                <span className="sk-row cc-row-actions cc-wrap">{g.missing.slice(0, 3).map((id, i) => <span key={id}>{i ? ", " : ""}<RecordLink id={id} muted /></span>)}{g.missing.length > 3 ? " +" + (g.missing.length - 3) : ""}</span>
              ) },
            ]}
          />
        </Card>
      </div>

      <SectionHead title="Training and vetting" meta="Expiring in the next 60 days or overdue" />
      <Card pad={false}>
        <Table
          rows={flags}
          rowKey={(f) => f.empId + f.what}
          initialSort={{ key: "d", dir: 1 }}
          empty="Nothing due in the next 60 days."
          cols={[
            { key: "e", label: "Staff member", width: "1.3fr", render: (f) => <RecordLink id={f.empId} /> },
            { key: "c", label: "Centre", width: "1fr", render: (f) => { const e = s.employees.find((x) => x.id === f.empId); return e?.centreId === "head" ? "Head office" : centreById(e?.centreId)?.name; } },
            { key: "w", label: "What", width: "1.6fr", render: (f) => <Chip tone={f.tone}>{f.what}</Chip> },
            { key: "d", label: "Date", width: ".8fr", sort: (f) => f.date, render: (f) => fmtDate(f.date) },
            { key: "a", label: "", width: "1.2fr", end: true, render: (f) => openTask(f.empId, f.what) ? <Chip tone="info">With HR</Chip> : <Btn size="sm" onClick={() => trainingTask(f.empId, f.what)}>Send to HR</Btn> },
          ]}
        />
      </Card>
      <p className="sk-muted cc-foot">Pulse records what the team does and when. Meeting the requirements of Tusla and the Early Years regulations stays the responsibility of the registered provider and each centre manager.</p>
    </>
  );
}
