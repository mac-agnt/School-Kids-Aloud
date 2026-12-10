/* Finance › Funding: NCS and ECCE records. Statuses are kept by staff in this
   demo; a link to the government systems is a proposed integration. */
import { useState } from "react";
import { Card, Chip, Menu, type Tone } from "../../components/ui";
import { can, useSka } from "../store";
import { childName, familyLabel } from "../derive";
import { FilterBar, Pills, RecordLink, Restricted, Table, fmtShort, type Col } from "../ui";
import type { Funding as Fund } from "../types";
import { ECCE_WEEKLY_DEMO, fundingExpected } from "./money";
import { Figure, Money } from "./shared";
import { remindFunding, setFundingStatus } from "./actions";

const TONE: Record<Fund["status"], Tone> = { active: "ok", "awaiting CHICK": "warn", expiring: "warn", reconcile: "info" };
const LABEL: Record<Fund["status"], string> = { active: "Active", "awaiting CHICK": "Awaiting CHICK", expiring: "Expiring", reconcile: "To reconcile" };

export default function Funding() {
  const s = useSka();
  const [scheme, setScheme] = useState<"all" | "ncs" | "ecce">("all");
  const [status, setStatus] = useState<"all" | "attention">("all");
  const fund = fundingExpected(s);
  const ok = can("finance", s.role);
  const rows = s.funding.filter((f) =>
    (scheme === "all" || (scheme === "ecce" ? f.scheme === "ECCE" : f.scheme !== "ECCE")) && (status === "all" || f.status !== "active"));
  const attention = s.funding.filter((f) => f.status !== "active").length;
  const cols: Col<Fund>[] = [
    { key: "f", label: "Family", width: "1.3fr", sort: (f) => familyLabel(s, f.familyId), render: (f) => <RecordLink id={f.familyId} /> },
    { key: "c", label: "Child", width: "1fr", sort: (f) => childName(s, f.childId), render: (f) => <RecordLink id={f.childId} muted /> },
    { key: "s", label: "Scheme", width: "1.1fr", sort: (f) => f.scheme, render: (f) => f.scheme },
    { key: "r", label: "Reference", width: "1fr", render: (f) => <Restricted what="finance" refId={f.id} inline audit={false}>{f.ref}</Restricted> },
    { key: "w", label: "Each week", width: ".8fr", num: true, sort: (f) => f.weekly, render: (f) => (f.scheme === "ECCE" ? f.hours + " hrs" : <Money v={f.weekly} />) },
    { key: "st", label: "Status", width: "1fr", sort: (f) => f.status, render: (f) => <Chip tone={TONE[f.status]}>{LABEL[f.status]}</Chip> },
    { key: "e", label: "Ends", width: ".7fr", sort: (f) => f.expires, render: (f) => fmtShort(f.expires) },
    { key: "a", label: "", width: "44px", end: true, render: (f) => ok ? (
      <span onClick={(e) => e.stopPropagation()}>
        <Menu label="Funding actions" align="end"
          trigger={(o, t) => <button type="button" className="ui-icon-btn" aria-label="More" aria-expanded={o} onClick={t}>⋯</button>}
          items={[
            ...(f.status === "expiring" ? [{ label: "Remind the family to renew", onSelect: () => remindFunding(f.id) }, { label: "Renewal received", onSelect: () => setFundingStatus(f.id, "active", "Renewal received") }] : []),
            ...(f.status === "awaiting CHICK" ? [{ label: "CHICK received, mark active", onSelect: () => setFundingStatus(f.id, "active", "CHICK received") }] : []),
            ...(f.status === "reconcile" ? [{ label: "Mark reconciled", onSelect: () => setFundingStatus(f.id, "active", "Reconciled") }] : []),
            ...(f.status === "active" ? [{ label: "Flag to reconcile", onSelect: () => setFundingStatus(f.id, "reconcile", "Flagged") }] : []),
          ]} />
      </span>
    ) : null },
  ];
  return (
    <>
      <div className="fi-figs">
        <Figure label="NCS awards" value={fund.ncs} note={<><Money v={fund.ncsWeek} /> a week off family bills</>} />
        <Figure label="ECCE places" value={fund.ecce} note={"15 hours a week each, demo capitation €" + ECCE_WEEKLY_DEMO} />
        <Figure label="Expected each month" value={<Money v={fund.monthly} />} note="NCS and ECCE together" />
        <Figure label="Need a look" tone={attention ? "bad" : undefined} value={attention} note="Expiring, awaiting CHICK or to reconcile" />
      </div>
      <div className="sk-note" style={{ marginBottom: 14 }}>
        These are the funding records School Kids Aloud keeps. In this demo staff update them by hand; reading them from the funding systems is a proposed integration that needs confirming.
      </div>
      <FilterBar>
        <Pills items={[["all", "All schemes (" + s.funding.length + ")"], ["ncs", "NCS"], ["ecce", "ECCE"]]} value={scheme} onPick={setScheme} />
        <Pills items={[["all", "Any status"], ["attention", "Needs a look (" + attention + ")"]]} value={status} onPick={setStatus} />
      </FilterBar>
      <Card pad={false}>
        <Table cols={cols} rows={rows} rowKey={(f) => f.id} initialSort={{ key: "st", dir: -1 }} max={30} />
      </Card>
    </>
  );
}
