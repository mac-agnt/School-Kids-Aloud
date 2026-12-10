/* Records › Families, Children, Employees and Linked records. One record per
   family, child and employee; every screen links here. Possible duplicates
   are reviewed field by field and never merged without a person. */
import { useMemo, useState } from "react";
import { Btn, Card, Chip, PageHead, SearchField } from "../../components/ui";
import { goRecords, openRecord } from "../bridge";
import { can, toast, useSka } from "../store";
import { appsOf, balanceOf, centreName, eur, fam, guardiansOf, kidsOf, primaryOf, trainingFlags } from "../derive";
import { dismissDuplicate, mergeFamilies } from "../actions";
import { COLLECTION_GROUPS, fmtDate } from "../seed";
import { CentreSwitcher, FilterBar, Pills, RecordLink, Restricted, StageChip, Table, inCentre, cls, type Col } from "../ui";
import type { Child, Employee, Family } from "../types";
import "../admissions/admissions.css";

const TITLES: Record<string, [string, string]> = {
  families: ["Families", "Every family on one record: guardians, children, applications, account and messages."],
  children: ["Children", "Each child's place, collection group and care needs. Medical and safeguarding detail is limited by role."],
  employees: ["Employees", "Staff records with role, centre, vetting, training and this week's rota."],
  linked: ["Linked records", "How records connect, and possible duplicates waiting for a person to decide."],
};

export default function RecordsSka({ tab }: { tab: string }) {
  const s = useSka();
  const [title] = TITLES[tab] || TITLES.families;
  const meta =
    tab === "families" ? s.families.filter((f) => !f.tags.some((t) => t.startsWith("Merged into"))).length + " families · " + s.guardians.length + " parents and guardians"
    : tab === "children" ? s.children.length + " children · " + s.children.filter((c) => c.status === "enrolled").length + " enrolled · " + s.children.filter((c) => c.status === "starting").length + " starting"
    : tab === "employees" ? s.employees.length + " employees across five centres and head office"
    : s.duplicates.filter((d) => d.status === "open").length + " possible duplicates to review";
  return (
    <div className="sk-page">
      <PageHead title={title} sub={meta} actions={tab !== "linked" && tab !== "employees" ? <CentreSwitcher /> : undefined} />
      {tab === "families" && <Families />}
      {tab === "children" && <Children />}
      {tab === "employees" && <Employees />}
      {tab === "linked" && <Linked />}
    </div>
  );
}

/* ── families ──────────────────────────────────────────────────────────── */
function Families() {
  const s = useSka();
  const [q, setQ] = useState("");
  const [f, setF] = useState<"all" | "enrolled" | "prospective" | "flagged">("all");
  const centreOf = (fid: string) => s.enrolments.find((e) => e.familyId === fid && e.status !== "ended")?.centreId || s.applications.find((a) => a.familyId === fid)?.centreId;
  const flagged = new Set(s.duplicates.filter((d) => d.status === "open").flatMap((d) => [d.a, d.b]));
  const rows = useMemo(() => {
    const t = q.trim().toLowerCase();
    return s.families.filter((x) => {
      if (x.tags.some((g) => g.startsWith("Merged into"))) return false;
      if (!inCentre(s.centre, centreOf(x.id))) return false;
      const enrolled = s.enrolments.some((e) => e.familyId === x.id && e.status !== "ended");
      if (f === "enrolled" && !enrolled) return false;
      if (f === "prospective" && enrolled) return false;
      if (f === "flagged" && !flagged.has(x.id)) return false;
      if (!t) return true;
      return [x.name, x.address, ...guardiansOf(s, x.id).flatMap((g) => [g.first, g.email, g.phone]), ...kidsOf(s, x.id).map((k) => k.first)].some((v) => (v || "").toLowerCase().includes(t));
    });
  }, [s, q, f]); // eslint-disable-line react-hooks/exhaustive-deps
  const showMoney = can("finance", s.role);
  const cols: Col<Family>[] = [
    { key: "name", label: "Family", width: "1.2fr", sort: (x) => x.name, render: (x) => <span><RecordLink id={x.id} />{flagged.has(x.id) && <> <Chip tone="warn">Possible duplicate</Chip></>}</span> },
    { key: "parent", label: "Primary contact", width: "1.4fr", render: (x) => { const g = primaryOf(s, x.id); return g ? <span>{g.first} {g.last} <span className="sk-muted">· {g.phone}</span></span> : "None"; } },
    { key: "kids", label: "Children", width: "1.3fr", render: (x) => kidsOf(s, x.id).map((k) => k.first).join(", ") },
    { key: "centre", label: "Centre", width: "1fr", sort: (x) => centreOf(x.id) || "", render: (x) => centreName(centreOf(x.id)) || <span className="sk-muted">Not placed</span> },
    { key: "bal", label: "Balance", width: "100px", num: true, sort: (x) => (showMoney ? balanceOf(s, x.id) : 0), render: (x) => (showMoney ? <span className={balanceOf(s, x.id) > 0 ? "ska-warn-text" : ""}>{eur(balanceOf(s, x.id))}</span> : <span className="sk-muted">Restricted</span>) },
    { key: "since", label: "Since", width: "90px", end: true, sort: (x) => x.created, render: (x) => <span className="sk-muted">{fmtDate(x.created)}</span> },
  ];
  return (
    <>
      <FilterBar>
        <SearchField value={q} onChange={setQ} placeholder="Search name, child, email, phone or address" />
        <Pills value={f} onPick={setF} items={[["all", "All"], ["enrolled", "Enrolled"], ["prospective", "Enquiring"], ["flagged", "Flagged (" + flagged.size + ")"]]} />
      </FilterBar>
      <Card pad={false} title={rows.length + " families"} meta="Open a family for guardians, children, applications, messages, account and timeline.">
        <Table cols={cols} rows={rows} rowKey={(x) => x.id} onRow={(x) => openRecord(x.id)} initialSort={{ key: "name", dir: 1 }} max={30} />
      </Card>
    </>
  );
}

/* ── children ──────────────────────────────────────────────────────────── */
function Children() {
  const s = useSka();
  const [q, setQ] = useState("");
  const [f, setF] = useState<"all" | "enrolled" | "starting" | "prospective" | "care">("all");
  const medical = can("medical", s.role);
  const rows = useMemo(() => {
    const t = q.trim().toLowerCase();
    return s.children.filter((c) => {
      if (!inCentre(s.centre, c.centreId || s.applications.find((a) => a.childId === c.id)?.centreId)) return false;
      if (f === "care") { if (!medical || !(c.medical || c.dietary || c.needs)) return false; }
      else if (f !== "all" && c.status !== f) return false;
      if (!t) return true;
      return [c.first, c.last, c.school, c.cls].some((v) => (v || "").toLowerCase().includes(t));
    });
  }, [s, q, f, medical]);
  const grpOf = (id: string) => COLLECTION_GROUPS.find((g) => g.childIds.includes(id));
  const cols: Col<Child>[] = [
    { key: "name", label: "Child", width: "1.3fr", sort: (c) => c.last + c.first, render: (c) => <span><RecordLink id={c.id} /><span className="sk-muted"> · {fam(s, c.familyId)?.name}</span></span> },
    { key: "school", label: "School and class", width: "1.5fr", sort: (c) => c.school, render: (c) => <span>{c.school} <span className="sk-muted">· {c.cls}</span></span> },
    { key: "centre", label: "Centre", width: "1fr", sort: (c) => c.centreId || "", render: (c) => centreName(c.centreId) || <span className="sk-muted">None yet</span> },
    { key: "grp", label: "Collection", width: ".9fr", render: (c) => { const g = grpOf(c.id); return g ? g.time + ", " + g.walk : <span className="sk-muted">None</span>; } },
    { key: "care", label: "Care needs", width: "1.2fr", render: (c) => (c.medical || c.dietary || c.needs ? (
      <Restricted what="medical" refId={c.id} inline audit={false}>{[c.medical, c.dietary].filter(Boolean).join("; ") || c.needs}</Restricted>
    ) : <span className="sk-muted">None recorded</span>) },
    { key: "status", label: "Status", width: "100px", sort: (c) => c.status, render: (c) => <Chip tone={c.status === "enrolled" ? "ok" : c.status === "starting" ? "accent" : "neutral"}>{{ enrolled: "Enrolled", starting: "Starting", prospective: "Enquiring", left: "Left" }[c.status]}</Chip> },
  ];
  return (
    <>
      <FilterBar>
        <SearchField value={q} onChange={setQ} placeholder="Search child, school or class" />
        <Pills value={f} onPick={setF} items={[["all", "All"], ["enrolled", "Enrolled"], ["starting", "Starting"], ["prospective", "Enquiring"], ...(medical ? [["care", "With care needs"] as ["care", string]] : [])]} />
      </FilterBar>
      {!medical && <p className="sk-note" style={{ marginBottom: 12 }}>Your role does not include medical or care detail. Those fields show as restricted; centre managers and childcare staff see them, and every view is logged.</p>}
      <Card pad={false} title={rows.length + " children"}>
        <Table cols={cols} rows={rows} rowKey={(c) => c.id} onRow={(c) => openRecord(c.id)} initialSort={{ key: "name", dir: 1 }} max={30} />
      </Card>
    </>
  );
}

/* ── employees ─────────────────────────────────────────────────────────── */
function Employees() {
  const s = useSka();
  const [q, setQ] = useState("");
  const [c, setC] = useState<string>("all");
  const flags = trainingFlags(s);
  const hr = can("hr", s.role) || can("workforce", s.role);
  const rows = s.employees.filter((e) => (c === "all" || e.centreId === c) && (!q.trim() || (e.first + " " + e.last + " " + e.role).toLowerCase().includes(q.trim().toLowerCase())));
  const cols: Col<Employee>[] = [
    { key: "name", label: "Name", width: "1.3fr", sort: (e) => e.last + e.first, render: (e) => <RecordLink id={e.id} /> },
    { key: "role", label: "Role", width: "1.3fr", sort: (e) => e.role, render: (e) => e.role },
    { key: "centre", label: "Centre", width: "1fr", sort: (e) => e.centreId, render: (e) => centreName(e.centreId) },
    { key: "level", label: "Qualification", width: ".8fr", render: (e) => e.level },
    { key: "days", label: "Usual days", width: "1fr", render: (e) => e.availability.join(" ") },
    { key: "flags", label: "Training", width: "1.1fr", render: (e) => { const n = flags.filter((x) => x.empId === e.id); return !hr ? <span className="sk-muted">Restricted</span> : n.length ? <Chip tone="warn">{n[0].what}</Chip> : <span className="sk-muted">Current</span>; } },
  ];
  return (
    <>
      <FilterBar>
        <SearchField value={q} onChange={setQ} placeholder="Search name or role" />
        <Pills value={c} onPick={setC} items={[["all", "All"], ["head", "Head office"], ["broombridge", "Broombridge"], ["pelletstown", "Pelletstown"], ["castleknock", "Castleknock"], ["phoenix", "Phoenix Park"], ["luttrellstown", "Luttrellstown"]]} />
      </FilterBar>
      <Card pad={false} title={rows.length + " employees"}>
        <Table cols={cols} rows={rows} rowKey={(e) => e.id} onRow={(e) => openRecord(e.id)} initialSort={{ key: "centre", dir: 1 }} />
      </Card>
    </>
  );
}

/* ── linked records and duplicates ─────────────────────────────────────── */
function Linked() {
  const s = useSka();
  const [pick, setPick] = useState<string | null>(null);
  const open = s.duplicates.filter((d) => d.status === "open");
  const closed = s.duplicates.filter((d) => d.status !== "open");
  const cur = s.duplicates.find((d) => d.id === (pick || open[0]?.id));
  return (
    <>
      <div className="sk-grid is-main">
        <div>
          {open.length === 0 && <Card title="No duplicates waiting"><p className="sk-muted">Every flagged pair has been decided. New ones appear here when an enquiry shares an email or phone with an existing family.</p></Card>}
          {cur && cur.status === "open" && <MergeReview key={cur.id} dupId={cur.id} />}
        </div>
        <Card title="Waiting for review" meta={open.length + " open · " + closed.length + " decided"}>
          <div className="sk-list">
            {open.map((d) => (
              <button key={d.id} type="button" className={cls("ska-onb-pick", cur?.id === d.id && "is-on")} onClick={() => setPick(d.id)}>
                <span className="sk-item-main">
                  <span className="sk-item-title">{fam(s, d.a)?.name} and {fam(s, d.b)?.name}</span>
                  <span className="sk-item-sub">{d.reason}</span>
                </span>
              </button>
            ))}
            {closed.map((d) => (
              <div key={d.id} className="sk-item">
                <div className="sk-item-main">
                  <div className="sk-item-title">{fam(s, d.a)?.name} and {fam(s, d.b)?.name}</div>
                  <div className="sk-item-sub">{d.status === "merged" ? "Merged" : "Kept separate"} by {d.resolvedBy}</div>
                </div>
                <Chip tone={d.status === "merged" ? "ok" : "neutral"}>{d.status === "merged" ? "Merged" : "Separate"}</Chip>
              </div>
            ))}
          </div>
          <p className="sk-muted" style={{ marginTop: 12 }}>
            Pulse flags a possible duplicate when an email or phone number matches. A shared name or email alone is never enough to merge: a person compares the records and picks each value.
          </p>
        </Card>
      </div>
      <Card title="How records connect" meta="Every screen reads these same records" style={{ marginTop: 14 }}>
        <div className="ska-links-map">
          {[
            ["Family", "guardians, children, account, messages, consent"],
            ["Child", "place, collection group, care needs, attendance"],
            ["Application", "enquiry, waiting list, offer, registration, onboarding"],
            ["Employee", "role, rota, leave, timesheets, training"],
            ["Centre", "sessions, capacity, staff, collection groups, camps"],
          ].map(([k, v]) => (
            <div key={k}><b>{k}</b><span>{v}</span></div>
          ))}
        </div>
        <div className="sk-row" style={{ marginTop: 12 }}>
          <Btn size="sm" variant="ghost" onClick={() => goRecords("ontology")}>Open the full ontology</Btn>
        </div>
      </Card>
    </>
  );
}

type FieldKey = "name" | "address" | "phone" | "email";
function MergeReview({ dupId }: { dupId: string }) {
  const s = useSka();
  const d = s.duplicates.find((x) => x.id === dupId)!;
  const A = fam(s, d.a)!, B = fam(s, d.b)!;
  const gA = primaryOf(s, A.id), gB = primaryOf(s, B.id);
  const [keep, setKeep] = useState<string>(A.id);
  const vals: Record<FieldKey, [string, string]> = {
    name: [A.name, B.name],
    address: [A.address || "None", B.address || "None"],
    phone: [gA?.phone || "", gB?.phone || ""],
    email: [gA?.email || "", gB?.email || ""],
  };
  const [choice, setChoice] = useState<Record<FieldKey, 0 | 1>>({ name: 0, address: 0, phone: 0, email: 0 });
  const [confirm, setConfirm] = useState(false);
  const allowed = can("admissions", s.role);
  const merge = () => {
    if (!allowed) return toast("Merging needs an admissions, centre manager or director role", "warn");
    const choices: Record<string, string> = {};
    (Object.keys(vals) as FieldKey[]).forEach((k) => { if (vals[k][0] !== vals[k][1]) choices[k] = vals[k][choice[k]]; });
    mergeFamilies(d.id, keep, choices);
    toast("Merged into the " + (keep === A.id ? A.name : B.name) + " family. Both histories kept.");
  };
  const side = (f: Family, i: 0 | 1) => (
    <div className={cls("ska-merge-side", keep === f.id && "is-keep")}>
      <div className="sk-row is-between">
        <b><RecordLink id={f.id} /></b>
        <label className="sk-row sk-muted"><input type="radio" name={"keep-" + d.id} checked={keep === f.id} onChange={() => setKeep(f.id)} /> Keep this record</label>
      </div>
      <div className="sk-muted">{f.id} · since {fmtDate(f.created)} · via {f.source}</div>
      <div className="sk-muted">{kidsOf(s, f.id).map((k) => k.first + " (" + k.status + ")").join(", ")}</div>
      <div className="sk-muted">{appsOf(s, f.id).map((a) => a.id).join(", ") || "No applications"}</div>
      {i === 0 ? null : null}
    </div>
  );
  return (
    <Card title={"Possible duplicate: " + A.name + " and " + B.name} meta={d.reason}>
      <div className="ska-merge">
        {side(A, 0)}
        {side(B, 1)}
      </div>
      <div className="ska-merge-fields">
        <div className="ska-merge-row is-head"><span>Field</span><span>{A.name}</span><span>{B.name}</span></div>
        {(Object.keys(vals) as FieldKey[]).map((k) => {
          const same = vals[k][0] === vals[k][1];
          return (
            <div key={k} className={cls("ska-merge-row", !same && "is-diff")}>
              <span className="sk-muted">{{ name: "Surname", address: "Address", phone: "Mobile", email: "Email" }[k]}</span>
              {[0, 1].map((i) => (
                <label key={i} className={cls("ska-merge-val", !same && choice[k] === i && "is-on")}>
                  {!same && <input type="radio" name={d.id + k} checked={choice[k] === i} onChange={() => setChoice((c) => ({ ...c, [k]: i as 0 | 1 }))} />}
                  <span>{vals[k][i]}</span>
                </label>
              ))}
            </div>
          );
        })}
      </div>
      <p className="sk-muted">Children, applications and messages move to the kept record. The other record stays in history, tagged with where it went.</p>
      {!confirm ? (
        <div className="sk-row">
          <Btn variant="primary" size="sm" onClick={() => setConfirm(true)}>Review merge</Btn>
          <Btn size="sm" onClick={() => { dismissDuplicate(d.id); toast("Kept as two separate families", "info"); }}>Different families</Btn>
        </div>
      ) : (
        <div className="sk-note is-warn">
          <b>Merge {keep === A.id ? B.name : A.name} into {keep === A.id ? A.name : B.name}?</b> This moves {kidsOf(s, keep === A.id ? B.id : A.id).length} child record(s) and {appsOf(s, keep === A.id ? B.id : A.id).length} application(s). It is logged and can be traced, but not undone in the demo.
          <div className="sk-row" style={{ marginTop: 10 }}>
            <Btn variant="primary" size="sm" onClick={merge}>Merge records</Btn>
            <Btn size="sm" variant="ghost" onClick={() => setConfirm(false)}>Cancel</Btn>
          </div>
        </div>
      )}
    </Card>
  );
}

export { StageChip };
