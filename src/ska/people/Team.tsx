/* People › Team: everyone on the books, filterable by centre and role, with a
   summary card for the person you pick. HR-only detail sits behind Restricted. */
import { useMemo, useState } from "react";
import { Btn, Card, Chip, Empty, SearchField } from "../../components/ui";
import { DEMO_DATE, fmtDate } from "../seed";
import { trainingFlags } from "../derive";
import { can, useSka, setCentre } from "../store";
import { goTab, openRecord, setIntent } from "../bridge";
import { Facts, FilterBar, Pills, RecordLink, Restricted, Table, type Col } from "../ui";
import type { CentreId, Employee } from "../types";
import { bookRefresher, refresherTitle } from "./actions";
import { centreLabel, fullName, payBand, refresherFor, roleGroup, ROTA_WEEK, type RoleGroup } from "./shared";

export default function Team() {
  const s = useSka();
  const [q, setQ] = useState("");
  const [group, setGroup] = useState<RoleGroup>("all");
  const [sel, setSel] = useState<string>("e-16");
  const flags = useMemo(() => trainingFlags(s), [s]);
  const rows = s.employees.filter((e) =>
    (s.centre === "all" || e.centreId === s.centre) &&
    (group === "all" || roleGroup(e) === group) &&
    (!q || (fullName(e) + " " + e.role + " " + e.homeArea).toLowerCase().includes(q.toLowerCase())));
  const counts = (g: RoleGroup) => s.employees.filter((e) => (s.centre === "all" || e.centreId === s.centre) && (g === "all" || roleGroup(e) === g)).length;
  const picked = s.employees.find((e) => e.id === sel) || rows[0];

  const cols: Col<Employee>[] = [
    { key: "name", label: "Name", width: "1.5fr", sort: (e) => e.last, render: (e) => <RecordLink id={e.id} /> },
    { key: "role", label: "Role", width: "1.4fr", sort: (e) => e.role, render: (e) => e.role },
    { key: "centre", label: "Centre", width: "1fr", sort: (e) => centreLabel(e.centreId), render: (e) => centreLabel(e.centreId) },
    { key: "level", label: "Qualification", width: ".8fr", sort: (e) => e.level, render: (e) => e.level },
    { key: "hours", label: "Hours", width: ".55fr", num: true, sort: (e) => e.hours, render: (e) => e.hours },
    { key: "garda", label: "Garda vetting", width: "1fr", sort: (e) => e.garda.status, render: (e) => <Chip tone={e.garda.status === "Vetted" ? "ok" : "bad"}>{e.garda.status}</Chip> },
    { key: "flags", label: "Training", width: ".8fr", sort: (e) => flags.filter((f) => f.empId === e.id).length,
      render: (e) => {
        const n = flags.filter((f) => f.empId === e.id).length;
        return n ? <Chip tone="warn">{n} due</Chip> : <span className="sk-muted">Current</span>;
      } },
  ];

  return (
    <div className="sk-grid is-main">
      <div>
        <FilterBar>
          <SearchField value={q} onChange={setQ} placeholder="Search name, role or area" />
          <Pills<RoleGroup>
            value={group}
            onPick={setGroup}
            items={[["all", "All " + counts("all")], ["managers", "Managers " + counts("managers")], ["practitioners", "Practitioners " + counts("practitioners")], ["relief", "Relief " + counts("relief")], ["head", "Head office " + counts("head")]]}
          />
        </FilterBar>
        <Card pad={false}>
          <Table cols={cols} rows={rows} rowKey={(e) => e.id} onRow={(e) => setSel(e.id)} initialSort={{ key: "centre", dir: 1 }}
            empty={<Empty title="No one matches" sub="Clear the search or pick another centre." />} />
        </Card>
      </div>
      {picked && <Summary e={picked} />}
    </div>
  );
}

function Summary({ e }: { e: Employee }) {
  const s = useSka();
  const shifts = s.shifts.filter((x) => x.empId === e.id && ROTA_WEEK.includes(x.date));
  const flags = trainingFlags(s).filter((f) => f.empId === e.id);
  const leave = s.leave.filter((l) => l.empId === e.id);
  return (
    <Card title={fullName(e)} meta={e.role + ", " + centreLabel(e.centreId)} className="pp-summary"
      actions={<Btn size="sm" onClick={() => openRecord(e.id)}>Open record</Btn>}>
      <Facts items={[
        ["Phone", e.phone],
        ["Email", e.email],
        ["Usual days", e.availability.join(", ")],
        ["Lives in", e.homeArea],
        ["Started", fmtDate(e.start)],
        ["Contracted", e.hours + " hours a week"],
        ["Pay band", <Restricted key="p" what="hr" refId={e.id} audit={false} inline>{payBand(e)}</Restricted>],
        ["Leave left", <Restricted key="l" what="hr" refId={e.id} audit={false} inline>{e.leaveLeft + " days"}</Restricted>],
        ["Garda vetting", e.garda.status],
        ["Vetting detail", <Restricted key="g" what="hr" refId={e.id} inline>{"Disclosure dated " + fmtDate(e.garda.date)}</Restricted>],
      ]} />
      <div className="pp-sum-sec">
        <div className="pp-sum-h">This week</div>
        {shifts.length === 0 ? <p className="sk-muted">Not rostered this week{e.role.includes("Relief") ? ". Available for cover." : "."}</p> : (
          <div className="pp-shiftchips">
            {shifts.map((x) => (
              <span key={x.id} className={"pp-shiftchip is-" + x.status}>
                <b>{x.date.slice(8)}</b> {x.status === "absent" ? "Absent" : x.start + " to " + x.end}{x.status === "cover" ? " cover" : ""}
              </span>
            ))}
          </div>
        )}
      </div>
      {flags.length > 0 && (
        <div className="pp-sum-sec">
          <div className="pp-sum-h">Training due</div>
          {flags.map((f) => {
            const what = refresherFor(f.what);
            const booked = s.tasks.some((t) => t.title === refresherTitle(e.id, what));
            return (
              <div key={f.what} className="sk-item">
                <div className="sk-item-main">
                  <div className="sk-item-title">{f.what}</div>
                  <div className="sk-item-sub">{f.what.startsWith("Garda") ? "Last vetted " : f.what.startsWith("Children") ? "Completed " : f.date < DEMO_DATE ? "Since " : "On "}{fmtDate(f.date)}</div>
                </div>
                <Btn size="sm" disabled={booked || !(can("hr", s.role) || s.role === "manager" || s.role === "executive")} onClick={() => bookRefresher(e.id, what, e.centreId)}>{booked ? "Requested" : what.startsWith("Garda") ? "Start renewal" : "Book refresher"}</Btn>
              </div>
            );
          })}
        </div>
      )}
      {leave.length > 0 && (
        <div className="pp-sum-sec">
          <div className="pp-sum-h">Leave</div>
          {leave.map((l) => (
            <div key={l.id} className="sk-item-sub">{l.kind}, {fmtDate(l.from)}{l.to !== l.from ? " to " + fmtDate(l.to) : ""}: {l.status}</div>
          ))}
        </div>
      )}
      {e.centreId !== "head" && (
        <div className="sk-row" style={{ marginTop: 14 }}>
          <Btn size="sm" variant="ghost" onClick={() => { setCentre(e.centreId as CentreId); setIntent("people:rota", { centreId: e.centreId, date: shifts[0]?.date || ROTA_WEEK[1] }); goTab("People", "rotas"); }}>
            View rota
          </Btn>
          <Btn size="sm" variant="ghost" onClick={() => goTab("People", "training")}>Training record</Btn>
        </div>
      )}
    </Card>
  );
}
