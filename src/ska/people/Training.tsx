/* People › Training: one row per person across vetting, Children First, first
   aid, manual handling, food safety and the fire plan (POL-10). What falls due
   in the next 60 days is listed first, each with one action. */
import { useMemo, useState } from "react";
import { Btn, Card, Chip, Empty } from "../../components/ui";
import { DEMO_DATE, addDays, daysBetween, fmtDate } from "../seed";
import { trainingFlags } from "../derive";
import { can, useSka, type SkaState } from "../store";
import { FilterBar, Pills, RecordLink, Restricted, Table, cls, type Col } from "../ui";
import type { Employee } from "../types";
import { bookRefresher, refresherTitle, remindPolicy } from "./actions";
import { centreLabel, foodSafety, plusYears, refresherFor } from "./shared";

type Cell = { label: string; tone: "ok" | "warn" | "bad" | "na"; date?: string };

function cells(s: SkaState, e: Employee, i: number): Record<string, Cell> {
  const soonD = addDays(DEMO_DATE, 60);
  const exp = (iso: string): Cell["tone"] => (iso < DEMO_DATE ? "bad" : iso <= soonD ? "warn" : "ok");
  const mh = plusYears(e.manualHandling, 3);
  const fs = foodSafety(e, i);
  const fsExp = fs ? plusYears(fs, 3) : "";
  const cf = daysBetween(e.childrenFirst, DEMO_DATE) > 3 * 365;
  const pol = s.acks.some((a) => a.policyId === "POL-10" && a.who === e.id && a.version >= 3);
  return {
    garda: { label: e.garda.status, tone: e.garda.status === "Vetted" ? "ok" : "bad", date: e.garda.date },
    cf: { label: cf ? "Refresher due" : "Complete", tone: cf ? "warn" : "ok", date: e.childrenFirst },
    fa: { label: e.firstAid < DEMO_DATE ? "Expired" : "Until " + fmtDate(e.firstAid), tone: exp(e.firstAid), date: e.firstAid },
    mh: { label: "Until " + fmtDate(mh), tone: exp(mh), date: mh },
    fs: fs ? { label: "Until " + fmtDate(fsExp), tone: exp(fsExp), date: fsExp } : { label: "Not required", tone: "na" },
    pol: { label: pol ? "Read v3" : "Not read", tone: pol ? "ok" : "warn" },
  };
}

function Pill({ c }: { c: Cell }) {
  return <span className={cls("pp-tr", "is-" + c.tone)}>{c.label}</span>;
}

type F = "all" | "due" | "pol";

export default function Training() {
  const s = useSka();
  const [f, setF] = useState<F>("all");
  const mayBook = can("hr", s.role) || s.role === "manager" || s.role === "executive";
  const flags = useMemo(() => trainingFlags(s).filter((x) => {
    const e = s.employees.find((y) => y.id === x.empId);
    return s.centre === "all" || e?.centreId === s.centre;
  }).sort((a, b) => a.date.localeCompare(b.date)), [s]);
  const staff = s.employees.map((e, i) => ({ e, c: cells(s, e, i) })).filter(({ e }) => s.centre === "all" || e.centreId === s.centre);
  const notRead = staff.filter((r) => r.c.pol.tone !== "ok");
  const rows = staff.filter((r) => f === "all" || (f === "due" ? Object.values(r.c).some((c) => c.tone === "warn" || c.tone === "bad") : r.c.pol.tone !== "ok"));

  type R = (typeof staff)[number];
  const cols: Col<R>[] = [
    { key: "who", label: "Who", width: "1.4fr", sort: (r) => r.e.last, render: (r) => <RecordLink id={r.e.id} /> },
    { key: "centre", label: "Centre", width: ".9fr", sort: (r) => centreLabel(r.e.centreId), render: (r) => centreLabel(r.e.centreId) },
    { key: "garda", label: "Garda vetting", width: "1.1fr", sort: (r) => r.c.garda.tone, render: (r) => (
      <span className="pp-tr-wrap"><Pill c={r.c.garda} />{r.c.garda.date && <Restricted what="hr" refId={r.e.id} audit={false} inline><span className="sk-muted">{fmtDate(r.c.garda.date)}</span></Restricted>}</span>
    ) },
    { key: "cf", label: "Children First", width: "1fr", sort: (r) => r.c.cf.tone, render: (r) => <Pill c={r.c.cf} /> },
    { key: "fa", label: "First aid", width: "1fr", sort: (r) => r.c.fa.date || "", render: (r) => <Pill c={r.c.fa} /> },
    { key: "mh", label: "Manual handling", width: "1fr", sort: (r) => r.c.mh.date || "", render: (r) => <Pill c={r.c.mh} /> },
    { key: "fs", label: "Food safety", width: "1fr", sort: (r) => r.c.fs.date || "", render: (r) => <Pill c={r.c.fs} /> },
    { key: "pol", label: "Fire plan POL-10", width: ".9fr", sort: (r) => r.c.pol.tone, render: (r) => <Pill c={r.c.pol} /> },
  ];

  return (
    <>
      <div className="sk-grid is-main">
        <Card title="Due in the next 60 days" meta={flags.length + " items across " + new Set(flags.map((x) => x.empId)).size + " people"}>
          {flags.length === 0 ? <p className="sk-muted">Nothing due.</p> : (
            <div className="sk-list">
              {flags.map((x) => {
                const e = s.employees.find((y) => y.id === x.empId)!;
                const what = refresherFor(x.what);
                const booked = s.tasks.some((t) => t.title === refresherTitle(e.id, what));
                return (
                  <div key={x.empId + x.what} className="sk-item">
                    <span className={cls("pp-flag", "is-" + x.tone)} aria-hidden="true" />
                    <div className="sk-item-main">
                      <div className="sk-item-title"><RecordLink id={e.id} muted /> · {x.what}</div>
                      <div className="sk-item-sub">{centreLabel(e.centreId)}, {x.what.startsWith("Garda") ? "last vetted " : x.what.startsWith("Children") ? "completed " : x.date < DEMO_DATE ? "since " : ""}{fmtDate(x.date)}</div>
                    </div>
                    <Btn size="sm" disabled={booked || !mayBook} title={mayBook ? "" : "HR or a manager books training"} onClick={() => bookRefresher(e.id, what, e.centreId)}>{booked ? "Requested" : what.startsWith("Garda") ? "Start renewal" : "Book refresher"}</Btn>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
        <Card title="Fire Safety and Evacuation, v3" meta={notRead.length + " of " + staff.length + " still to read the new plan"}>
          <p className="sk-muted" style={{ marginTop: 0 }}>Updated 5 October with the new assembly point at Castleknock. Staff read and acknowledge it before their next shift.</p>
          <div className="pp-names">
            {notRead.map((r) => <RecordLink key={r.e.id} id={r.e.id} />)}
            {notRead.length === 0 && <Chip tone="ok">Everyone has read it</Chip>}
          </div>
          {notRead.length > 0 && (
            <Btn size="sm" style={{ marginTop: 12 }} disabled={!mayBook} onClick={() => remindPolicy(notRead.map((r) => r.e.id), "POL-10 Fire Safety and Evacuation")}>
              Remind {notRead.length}
            </Btn>
          )}
        </Card>
      </div>
      <FilterBar>
        <Pills<F> value={f} onPick={setF} items={[["all", "Everyone " + staff.length], ["due", "Something due"], ["pol", "Fire plan not read " + notRead.length]]} />
      </FilterBar>
      <Card pad={false}>
        <Table cols={cols} rows={rows} rowKey={(r) => r.e.id} empty={<Empty title="Nothing due" sub="Everyone in this view is current." />} />
      </Card>
      <p className="sk-muted" style={{ marginTop: 12 }}>
        Food safety and manual handling dates are demonstration data. Vetting dates are shown to HR only.
      </p>
    </>
  );
}
