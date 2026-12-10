/* People › Leave: requests to decide, each checked for clashes with the rota,
   camps and other leave at the same centre before anyone approves it. */
import { useState } from "react";
import { Btn, Card, Chip, Empty } from "../../components/ui";
import { CAMPS, centreById, empName, fmtDate } from "../seed";
import { coverage } from "../derive";
import { useSka, type SkaState } from "../store";
import { FilterBar, Pills, RecordLink, Restricted, Table, type Col } from "../ui";
import type { CentreId, Leave as LeaveT } from "../types";
import { leave as decide } from "./actions";
import { canDecideLeave, centreLabel, leaveDays } from "./shared";

/** What approving this request would collide with. */
export function clashes(s: SkaState, l: LeaveT): string[] {
  const e = s.employees.find((x) => x.id === l.empId);
  if (!e || e.centreId === "head") return [];
  const c = e.centreId as CentreId;
  const days = leaveDays(l);
  const out: string[] = [];
  const camp = CAMPS.find((k) => k.centreId === c && k.from <= l.to && k.to >= l.from);
  if (camp) out.push(camp.title + " runs at " + centreById(c)!.name + " on these days");
  s.leave.filter((o) => o.id !== l.id && o.status !== "declined" && o.from <= l.to && o.to >= l.from)
    .filter((o) => s.employees.find((x) => x.id === o.empId)?.centreId === c)
    .forEach((o) => out.push("Overlaps " + empName(o.empId) + "'s " + o.kind.toLowerCase()));
  // Rota days already on the system: would this leave the centre below the configured rule?
  const sim = { ...s, shifts: s.shifts.map((x) => (x.empId === l.empId && days.includes(x.date) ? { ...x, status: "absent" as const } : x)) } as SkaState;
  days.forEach((d) => {
    if (!s.shifts.some((x) => x.empId === l.empId && x.date === d && x.status !== "absent")) return;
    const cov = coverage(sim, c, d);
    if (cov.short) out.push("Leaves " + centreById(c)!.name + " below the configured rule on " + fmtDate(d, true));
  });
  return out;
}

type F = "pending" | "approved" | "declined" | "all";

export default function Leave() {
  const s = useSka();
  const [f, setF] = useState<F>("pending");
  const mine = s.leave.filter((l) => {
    const e = s.employees.find((x) => x.id === l.empId);
    return s.centre === "all" || e?.centreId === s.centre;
  });
  const rows = mine.filter((l) => f === "all" || l.status === f).sort((a, b) => a.from.localeCompare(b.from));
  const may = canDecideLeave(s);
  const n = (k: F) => mine.filter((l) => k === "all" || l.status === k).length;

  const cols: Col<LeaveT>[] = [
    { key: "who", label: "Who", width: "1.3fr", sort: (l) => empName(l.empId), render: (l) => <RecordLink id={l.empId} /> },
    { key: "centre", label: "Centre", width: ".9fr", render: (l) => centreLabel(s.employees.find((e) => e.id === l.empId)?.centreId || "") },
    { key: "kind", label: "Type", width: "1fr", sort: (l) => l.kind, render: (l) => l.kind },
    { key: "when", label: "Dates", width: "1.1fr", sort: (l) => l.from, render: (l) => fmtDate(l.from) + (l.to !== l.from ? " to " + fmtDate(l.to) : "") + " (" + leaveDays(l).length + "d)" },
    { key: "note", label: "Note", width: "1.4fr", render: (l) => l.kind === "Sick leave"
      ? <Restricted what="hr" refId={l.id} audit={false} inline>{l.note || "No note"}</Restricted>
      : <span className="sk-muted">{l.note || "None"}</span> },
    { key: "check", label: "Clashes", width: "1.6fr", render: (l) => {
      const c = clashes(s, l);
      return c.length ? <span className="pp-clash" title={c.join(". ")}>{c[0]}{c.length > 1 ? " +" + (c.length - 1) : ""}</span> : <span className="sk-muted">None found</span>;
    } },
    { key: "act", label: "", width: "1.3fr", end: true, render: (l) => l.status !== "pending"
      ? <Chip tone={l.status === "approved" ? "ok" : "neutral"}>{l.status === "approved" ? "Approved" : "Declined"}</Chip>
      : may ? (
        <span className="sk-row" style={{ justifyContent: "flex-end" }}>
          <Btn size="sm" variant="ghost" onClick={() => decide(l.id, false, l.empId)}>Decline</Btn>
          <Btn size="sm" variant="primary" onClick={() => decide(l.id, true, l.empId)}>Approve</Btn>
        </span>
      ) : <span className="sk-muted">HR or a manager decides</span> },
  ];

  return (
    <>
      <FilterBar>
        <Pills<F> value={f} onPick={setF} items={[["pending", "Waiting " + n("pending")], ["approved", "Approved " + n("approved")], ["declined", "Declined " + n("declined")], ["all", "All " + n("all")]]} />
      </FilterBar>
      <Card pad={false}>
        <Table cols={cols} rows={rows} rowKey={(l) => l.id}
          empty={<Empty title={f === "pending" ? "No leave waiting" : "Nothing here"} sub="Requests from staff land here with any clash already checked." />} />
      </Card>
      <p className="sk-muted" style={{ marginTop: 12 }}>
        Clashes are checked against the rota on file, camps and other leave at the same centre. Approving a request marks the rostered shifts as absent and recalculates coverage.
      </p>
    </>
  );
}
