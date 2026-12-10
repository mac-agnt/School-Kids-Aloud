/* Marketing › Communications: every message in and out, on the family's record. */
import { useMemo, useState } from "react";
import { Btn, Card, Chip, Drawer, SearchField, type Tone } from "../../components/ui";
import { can, useSka } from "../store";
import { familyLabel } from "../derive";
import { FilterBar, Pills, RecordLink, Simulated, Table, type Col } from "../ui";
import type { Comm } from "../types";
import { discardDraft, sendDraft } from "./actions";

const ST: Record<Comm["status"], [string, Tone]> = {
  draft: ["Draft", "neutral"], scheduled: ["Scheduled", "info"], sent: ["Sent", "ok"], delivered: ["Delivered", "ok"], opened: ["Opened", "ok"], received: ["Received", "accent"],
};
const when = (iso: string) => {
  const d = new Date(iso.slice(0, 10) + "T12:00:00");
  return d.toLocaleDateString("en-IE", { day: "numeric", month: "short" }) + (iso.length > 10 ? " " + iso.slice(11, 16) : "");
};

export function heldReason(s: ReturnType<typeof useSka>, c: Comm) {
  if (c.kind !== "marketing" || c.status !== "draft") return "";
  const f = s.families.find((x) => x.id === c.familyId);
  if (!f) return "";
  if (f.suppressed) return "Held: the family asked not to be contacted.";
  if (!f.marketingConsent) return "Held: the family has not agreed to marketing. It stays a draft and is never sent.";
  return "";
}

export default function Comms() {
  const s = useSka();
  const [q, setQ] = useState("");
  const [ch, setCh] = useState<"all" | Comm["channel"]>("all");
  const [st, setSt] = useState<"all" | "draft" | "out" | "in">("all");
  const [kind, setKind] = useState<"all" | "service" | "marketing">("all");
  const [open, setOpen] = useState<string | null>(null);
  const rows = useMemo(() => {
    const t = q.trim().toLowerCase();
    return s.comms.filter((c) =>
      (ch === "all" || c.channel === ch) &&
      (kind === "all" || c.kind === kind) &&
      (st === "all" || (st === "draft" ? c.status === "draft" : st === "in" ? c.direction === "in" : c.direction === "out" && c.status !== "draft")) &&
      (!t || (c.subject + " " + familyLabel(s, c.familyId) + " " + (c.templateId || "") + " " + (c.campaignId || "")).toLowerCase().includes(t)));
  }, [s, q, ch, st, kind]);
  const drafts = s.comms.filter((c) => c.status === "draft").length;
  const held = s.comms.filter((c) => heldReason(s, c)).length;
  const cols: Col<Comm>[] = [
    { key: "at", label: "When", width: ".9fr", sort: (c) => c.at, render: (c) => <span className="sk-num">{when(c.at)}</span> },
    { key: "fam", label: "Family", width: "1.2fr", sort: (c) => familyLabel(s, c.familyId), render: (c) => <RecordLink id={c.familyId} /> },
    { key: "sub", label: "Subject", width: "2.2fr", sort: (c) => c.subject, render: (c) => <span style={{ color: "var(--ink)" }}>{c.direction === "in" ? "↙ " : ""}{c.subject}</span> },
    { key: "ch", label: "Channel", width: ".7fr", sort: (c) => c.channel, render: (c) => c.channel },
    { key: "kind", label: "Type", width: ".8fr", sort: (c) => c.kind, render: (c) => (c.kind === "marketing" ? "Marketing" : "Service") },
    { key: "st", label: "Status", width: ".9fr", sort: (c) => c.status, render: (c) => (heldReason(s, c) ? <Chip tone="warn">Held</Chip> : <Chip tone={ST[c.status][1]}>{ST[c.status][0]}</Chip>) },
  ];
  const c = s.comms.find((x) => x.id === open);
  const reason = c ? heldReason(s, c) : "";
  return (
    <>
      <FilterBar>
        <SearchField value={q} onChange={setQ} placeholder="Search subject, family, template" />
        <Pills items={[["all", "All channels"], ["Email", "Email"], ["SMS", "SMS"], ["Phone", "Phone"], ["Portal", "Portal"]]} value={ch} onPick={setCh} />
      </FilterBar>
      <FilterBar>
        <Pills items={[["all", "Everything"], ["out", "Sent"], ["in", "Received"], ["draft", "Drafts (" + drafts + ")"]]} value={st} onPick={setSt} />
        <Pills items={[["all", "Service and marketing"], ["service", "Service"], ["marketing", "Marketing"]]} value={kind} onPick={setKind} />
        {held > 0 && <span className="sk-muted">{held} marketing {held === 1 ? "message is" : "messages are"} held for consent</span>}
      </FilterBar>
      <Card pad={false}>
        <Table cols={cols} rows={rows} rowKey={(r) => r.id} onRow={(r) => setOpen(r.id)} initialSort={{ key: "at", dir: -1 }} max={40} />
      </Card>
      {c && (
        <Drawer open={!!c} onClose={() => setOpen(null)} title={c.subject} sub={(c.direction === "in" ? "From " : "To ") + familyLabel(s, c.familyId) + " · " + c.channel}
          actions={c.status === "draft" ? <Simulated>Simulated</Simulated> : undefined}>
          <div className="sk-grid" style={{ gap: 16 }}>
            <dl className="sk-facts">
              <div><dt>Family</dt><dd><RecordLink id={c.familyId} /></dd></div>
              <div><dt>Status</dt><dd>{reason ? <Chip tone="warn">Held</Chip> : <Chip tone={ST[c.status][1]}>{ST[c.status][0]}</Chip>}</dd></div>
              <div><dt>When</dt><dd>{when(c.at)}</dd></div>
              <div><dt>By</dt><dd>{c.by}</dd></div>
              <div><dt>Template</dt><dd>{c.templateId ? s.templates.find((t) => t.id === c.templateId)?.name || c.templateId : "None"}</dd></div>
              <div><dt>Campaign</dt><dd>{c.campaignId ? s.campaigns.find((x) => x.id === c.campaignId)?.name || c.campaignId : "None"}</dd></div>
            </dl>
            {reason && <div className="sk-note is-warn">{reason}</div>}
            <div className="mk-mail"><div className="mk-mail-body">{c.body}</div></div>
            {c.status === "draft" && (
              <div className="sk-row">
                <Btn variant="primary" disabled={!!reason || !(can("marketing", s.role) || can("admissions", s.role) || can("finance", s.role))} onClick={() => sendDraft(c.id)}>Send</Btn>
                <Btn variant="ghost" onClick={() => { discardDraft(c.id); setOpen(null); }}>Discard draft</Btn>
                <Simulated>Simulated, nothing leaves the demo</Simulated>
              </div>
            )}
          </div>
        </Drawer>
      )}
    </>
  );
}
