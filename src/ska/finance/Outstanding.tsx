/* Finance › Outstanding payments. Reminders are drafted, then a person
   approves each one. No automatic penalties, no automatic withdrawal of a place. */
import { useState } from "react";
import { Btn, Card, Chip, Menu } from "../../components/ui";
import { can, useSka } from "../store";
import { familyLabel } from "../derive";
import { RecordLink, Simulated, Table, fmtShort, type Col } from "../ui";
import { ageing, overdueAccounts, type Account } from "./money";
import { Figure, Money } from "./shared";
import { AccountDrawer } from "./Accounts";
import { approveReminder, draftReminder, offerPaymentPlan } from "./actions";

export default function Outstanding() {
  const s = useSka();
  const [open, setOpen] = useState<string | null>(null);
  const rows = overdueAccounts(s);
  const age = ageing(s);
  const total = rows.reduce((t, a) => t + a.overdue, 0);
  const ok = can("finance", s.role);
  const reminders = (fid: string) => s.comms.filter((c) => c.familyId === fid && c.templateId === "TPL-13" && c.by === "Finance Assistant");
  const draftOf = (fid: string) => reminders(fid).find((c) => c.status === "draft");
  const sentCount = (fid: string) => reminders(fid).filter((c) => c.status !== "draft").length;
  const cols: Col<Account>[] = [
    { key: "f", label: "Family", width: "1.4fr", sort: (a) => familyLabel(s, a.familyId), render: (a) => <RecordLink id={a.familyId} /> },
    { key: "o", label: "Overdue", width: ".9fr", num: true, sort: (a) => a.overdue, render: (a) => <Money v={a.overdue} tone="bad" /> },
    { key: "d", label: "Days past due", width: ".8fr", num: true, sort: (a) => a.oldestDays, render: (a) => a.oldestDays },
    { key: "p", label: "Last paid", width: ".8fr", sort: (a) => a.lastPay, render: (a) => (a.lastPay ? fmtShort(a.lastPay) : "") },
    { key: "r", label: "Reminders", width: "1.1fr", render: (a) => {
      const d = draftOf(a.familyId);
      const n = sentCount(a.familyId);
      const plan = s.families.find((f) => f.id === a.familyId)?.tags.find((t) => t.startsWith("Payment plan"));
      return plan ? <Chip tone="info">Plan offered</Chip> : d ? <Chip tone="warn">Draft waiting</Chip> : n ? <Chip tone="neutral">{n} sent</Chip> : <span className="sk-muted">None yet</span>;
    } },
    { key: "a", label: "", width: "1.6fr", end: true, render: (a) => {
      if (!ok) return null;
      const d = draftOf(a.familyId);
      return (
        <span className="sk-row" style={{ justifyContent: "flex-end", flexWrap: "nowrap" }} onClick={(e) => e.stopPropagation()}>
          {d ? (
            <Btn size="sm" variant="primary" onClick={() => approveReminder(d.id)}>Approve and send</Btn>
          ) : (
            <Btn size="sm" onClick={() => draftReminder(a.familyId, sentCount(a.familyId) ? 2 : 1)}>Draft reminder</Btn>
          )}
          <Menu label="More" align="end"
            trigger={(o, t) => <button type="button" className="ui-icon-btn" aria-label="More" aria-expanded={o} onClick={t}>⋯</button>}
            items={[
              { label: "Open account", onSelect: () => setOpen(a.familyId) },
              { label: "Offer a 4-week payment plan", onSelect: () => offerPaymentPlan(a.familyId, 4) },
              { label: "Offer an 8-week payment plan", onSelect: () => offerPaymentPlan(a.familyId, 8) },
            ]} />
        </span>
      );
    } },
  ];
  return (
    <>
      <div className="fi-figs">
        <Figure label="Overdue in total" tone={rows.length ? "bad" : undefined} value={<Money v={total} />} note={rows.length + " families"} />
        {age.map((b) => <Figure key={b.id} label={b.label} value={<Money v={b.amount} />} note={b.families + (b.families === 1 ? " family" : " families")} />)}
      </div>
      <Card title="How reminders work" meta="Every step waits for a person" style={{ marginBottom: 14 }}>
        <div className="fi-steps">
          <div><b>A week past due</b>A friendly note is drafted for Finance to approve.</div>
          <div><b>Two weeks past due</b>A second note offers a payment plan.</div>
          <div><b>Three weeks past due</b>The centre manager calls the family.</div>
          <div><b>Never automatic</b>No penalties are added and no place is withdrawn without a decision by Jade.</div>
        </div>
      </Card>
      <Card pad={false}>
        <Table cols={cols} rows={rows} rowKey={(a) => a.familyId} onRow={(a) => setOpen(a.familyId)} initialSort={{ key: "o", dir: -1 }}
          empty="Nobody is overdue. Every account is up to date." />
      </Card>
      <div className="sk-row" style={{ marginTop: 10 }}><Simulated>Reminders are simulated, nothing leaves the demo</Simulated></div>
      <AccountDrawer familyId={open} onClose={() => setOpen(null)} />
    </>
  );
}
