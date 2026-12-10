/* People › Timesheets: week of 14 December. Recorded hours against the rota,
   variances to query, and one approval per centre for everything that matches. */
import { useState } from "react";
import { Btn, Card, Chip, Empty } from "../../components/ui";
import { CENTRES, fmtDate } from "../seed";
import { can, useSka } from "../store";
import { FilterBar, Pills, RecordLink, Restricted, Table, cls, type Col } from "../ui";
import type { Timesheet } from "../types";
import { approveCentreTimesheets, approveTimesheet, queryTimesheet } from "./actions";
import { centreLabel } from "./shared";

type F = "all" | "open" | "exception" | "approved";
const WEEK = "2026-12-14";

export default function Timesheets() {
  const s = useSka();
  const [f, setF] = useState<F>("all");
  const may = can("hr", s.role) || s.role === "manager";
  const centreOf = (id: string) => s.employees.find((e) => e.id === id)?.centreId || "";
  const scoped = s.timesheets.filter((t) => t.week === WEEK && (s.centre === "all" || centreOf(t.empId) === s.centre));
  const rows = scoped.filter((t) => f === "all" || t.status === f);
  const n = (k: F) => scoped.filter((t) => k === "all" || t.status === k).length;
  const fmtH = (h: number) => (Math.round(h * 10) / 10).toFixed(1);

  const cols: Col<Timesheet>[] = [
    { key: "who", label: "Who", width: "1.4fr", sort: (t) => t.empId, render: (t) => <RecordLink id={t.empId} /> },
    { key: "centre", label: "Centre", width: "1fr", sort: (t) => centreOf(t.empId), render: (t) => centreLabel(centreOf(t.empId)) },
    { key: "sch", label: "Rota", width: ".6fr", num: true, sort: (t) => t.scheduled, render: (t) => fmtH(t.scheduled) },
    { key: "rec", label: "Recorded", width: ".7fr", num: true, sort: (t) => t.recorded, render: (t) => fmtH(t.recorded) },
    { key: "var", label: "Variance", width: ".7fr", num: true, sort: (t) => t.recorded - t.scheduled, render: (t) => {
      const v = t.recorded - t.scheduled;
      return <span className={cls(Math.abs(v) > 0.05 && "pp-var")}>{v > 0 ? "+" : ""}{fmtH(v)}</span>;
    } },
    { key: "note", label: "Note", width: "1.7fr", render: (t) => t.note ? <Restricted what="hr" refId={"ts-" + t.empId} audit={false} inline>{t.note}</Restricted> : <span className="sk-muted">Matches the rota</span> },
    { key: "st", label: "Status", width: ".8fr", sort: (t) => t.status, render: (t) => <Chip tone={t.status === "approved" ? "ok" : t.status === "exception" ? "warn" : "neutral"}>{t.status === "approved" ? "Approved" : t.status === "exception" ? "Variance" : "Submitted"}</Chip> },
    { key: "act", label: "", width: "1.4fr", end: true, render: (t) => t.status === "approved" ? null : may ? (
      <span className="sk-row" style={{ justifyContent: "flex-end" }}>
        {t.status === "exception" && <Btn size="sm" variant="ghost" onClick={() => queryTimesheet(t.empId)}>Query</Btn>}
        <Btn size="sm" onClick={() => approveTimesheet(t.empId)}>Approve</Btn>
      </span>
    ) : <span className="sk-muted">HR or a manager</span> },
  ];

  const centres = CENTRES.filter((c) => s.centre === "all" || c.id === s.centre);
  return (
    <>
      <div className="pp-ts-centres">
        {centres.map((c) => {
          const ts = s.timesheets.filter((t) => t.week === WEEK && centreOf(t.empId) === c.id);
          const open = ts.filter((t) => t.status === "open");
          const ex = ts.filter((t) => t.status === "exception").length;
          const hrs = ts.reduce((a, t) => a + t.recorded, 0);
          return (
            <div key={c.id} className="pp-ts-c">
              <div className="sk-row is-between">
                <b>{centreLabel(c.id)}</b>
                <span className="sk-muted sk-num">{fmtH(hrs)} h</span>
              </div>
              <div className="sk-item-sub">{open.length} to approve{ex ? ", " + ex + " with a variance" : ""}</div>
              <Btn size="sm" variant={open.length ? "secondary" : "ghost"} disabled={!may || !open.length}
                onClick={() => approveCentreTimesheets(open.map((t) => t.empId), c.name)}>
                {open.length ? "Approve " + open.length + " matching" : "All approved"}
              </Btn>
            </div>
          );
        })}
      </div>
      <FilterBar>
        <Pills<F> value={f} onPick={setF} items={[["all", "All " + n("all")], ["open", "Submitted " + n("open")], ["exception", "Variance " + n("exception")], ["approved", "Approved " + n("approved")]]} />
        <span className="sk-muted">Week of {fmtDate(WEEK)}. Variances are never approved in bulk.</span>
      </FilterBar>
      <Card pad={false}>
        <Table cols={cols} rows={rows} rowKey={(t) => t.empId} initialSort={{ key: "centre", dir: 1 }} empty={<Empty title="Nothing here" sub="Try another filter or centre." />} />
      </Card>
    </>
  );
}
