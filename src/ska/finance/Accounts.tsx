/* Finance › Family accounts. */
import { useMemo, useState } from "react";
import { Btn, Card, Chip, Drawer, SearchField } from "../../components/ui";
import { can, useSka } from "../store";
import { centreName, familyLabel } from "../derive";
import { Field, FilterBar, Pills, RecordLink, Restricted, Simulated, Table, fmtShort, type Col } from "../ui";
import { accountOf, accounts, weeklyFeeOf, type Account } from "./money";
import { Money } from "./shared";
import { offerPaymentPlan, recordPayment, sendStatement } from "./actions";

export function AccountDrawer({ familyId, onClose }: { familyId: string | null; onClose: () => void }) {
  const s = useSka();
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("Card");
  if (!familyId) return null;
  const a = accountOf(s, familyId);
  const fam = s.families.find((f) => f.id === familyId);
  const funding = s.funding.filter((f) => f.familyId === familyId);
  const ok = can("finance", s.role);
  const pay = Number(amount || (a.overdue > 0.5 ? a.overdue.toFixed(2) : a.balance > 0 ? a.balance.toFixed(2) : 0));
  return (
    <Drawer open onClose={onClose} title={familyLabel(s, familyId) + " account"} sub={<RecordLink id={familyId}>Open the family record</RecordLink>} width={600}>
      <div className="sk-grid" style={{ gap: 16 }}>
        <dl className="sk-facts" style={{ ["--cols" as string]: "3" }}>
          <div><dt>Balance to date</dt><dd><Money v={a.balance} tone={a.balance > 0.5 ? "warn" : "ok"} /></dd></div>
          <div><dt>Overdue</dt><dd><Money v={a.overdue} tone={a.overdue > 0.5 ? "bad" : undefined} /></dd></div>
          <div><dt>Weekly fees</dt><dd><Money v={weeklyFeeOf(s, familyId)} /></dd></div>
          <div><dt>Paid this term</dt><dd><Money v={a.paid} /></dd></div>
          <div><dt>Subsidy applied</dt><dd><Money v={a.subsidy} /></dd></div>
          <div><dt>Booked ahead</dt><dd><Money v={a.scheduled} /></dd></div>
        </dl>
        {fam && fam.tags.some((t) => t.startsWith("Payment plan")) && <div className="sk-note">{fam.tags.find((t) => t.startsWith("Payment plan"))}</div>}
        {funding.length > 0 && (
          <div>
            <h4 style={{ margin: "0 0 8px", fontSize: 13 }}>Funding applied</h4>
            {funding.map((f) => (
              <div key={f.id} className="sk-row is-between" style={{ fontSize: 12.5, padding: "4px 0" }}>
                <span>{f.scheme} · <Restricted what="finance" refId={f.id} inline audit={false}>{f.ref}</Restricted></span>
                <span>{f.weekly ? <Money v={f.weekly} /> : "15 hours a week"} <Chip tone={f.status === "active" ? "ok" : "warn"}>{f.status}</Chip></span>
              </div>
            ))}
          </div>
        )}
        <div>
          <h4 style={{ margin: "0 0 4px", fontSize: 13 }}>Statement</h4>
          <div className="fi-lines">
            {ok ? a.lines.slice().reverse().map((l) => (
              <div key={l.id} className="fi-line-row">
                <span className="sk-num">{fmtShort(l.date)}</span>
                <span>{l.kind}<small>{l.ref}{l.centreId ? " · " + centreName(l.centreId) : ""}</small></span>
                <Money v={l.amount} tone={l.amount < 0 ? "ok" : undefined} />
              </div>
            )) : <Restricted what="finance" refId={familyId}>{null}</Restricted>}
          </div>
        </div>
        {ok && (
          <div className="sk-grid" style={{ gap: 12 }}>
            <div className="sk-form">
              <Field label="Record a payment" hint="Amount received, in euro">
                <input inputMode="decimal" value={amount} placeholder={pay ? pay.toFixed(2) : "0.00"} onChange={(e) => setAmount(e.target.value.replace(/[^0-9.]/g, ""))} />
              </Field>
              <Field label="How it was paid">
                <select value={method} onChange={(e) => setMethod(e.target.value)}>
                  <option>Card</option><option>Bank transfer</option><option>Direct debit</option><option>Cash</option>
                </select>
              </Field>
            </div>
            <div className="sk-row">
              <Btn variant="primary" disabled={!(pay > 0)} onClick={() => { recordPayment(familyId, pay, method); setAmount(""); }}>Record payment</Btn>
              <Btn onClick={() => sendStatement(familyId)}>Send statement</Btn>
              {a.overdue > 0.5 && <Btn variant="ghost" onClick={() => offerPaymentPlan(familyId, 4)}>Offer a 4-week plan</Btn>}
              <Simulated>Statements are simulated</Simulated>
            </div>
          </div>
        )}
      </div>
    </Drawer>
  );
}

export default function Accounts() {
  const s = useSka();
  const [q, setQ] = useState("");
  const [f, setF] = useState<"all" | "overdue" | "owing" | "ncs">("all");
  const [open, setOpen] = useState<string | null>(null);
  const all = useMemo(() => accounts(s), [s]);
  const rows = all.filter((a) => {
    const fam = s.families.find((x) => x.id === a.familyId);
    if (q && !familyLabel(s, a.familyId).toLowerCase().includes(q.toLowerCase())) return false;
    if (f === "overdue") return a.overdue > 0.5;
    if (f === "owing") return a.balance > 0.5;
    if (f === "ncs") return !!fam?.ncs;
    return true;
  });
  const centreOf = (a: Account) => a.lines.find((l) => l.centreId)?.centreId;
  const cols: Col<Account>[] = [
    { key: "f", label: "Family", width: "1.6fr", sort: (a) => familyLabel(s, a.familyId), render: (a) => <RecordLink id={a.familyId} /> },
    { key: "c", label: "Centre", width: "1fr", sort: (a) => centreName(centreOf(a)), render: (a) => centreName(centreOf(a)) },
    { key: "w", label: "Weekly", width: ".8fr", num: true, sort: (a) => weeklyFeeOf(s, a.familyId), render: (a) => <Money v={weeklyFeeOf(s, a.familyId)} /> },
    { key: "b", label: "Balance", width: ".9fr", num: true, sort: (a) => a.balance, render: (a) => <Money v={a.balance} tone={a.balance > 0.5 ? "warn" : undefined} /> },
    { key: "o", label: "Overdue", width: ".9fr", num: true, sort: (a) => a.overdue, render: (a) => (a.overdue > 0.5 ? <Money v={a.overdue} tone="bad" /> : "") },
    { key: "p", label: "Last paid", width: ".8fr", sort: (a) => a.lastPay, render: (a) => (a.lastPay ? fmtShort(a.lastPay) : "") },
  ];
  return (
    <>
      <FilterBar>
        <SearchField value={q} onChange={setQ} placeholder="Search families" />
        <Pills items={[["all", "All accounts (" + all.length + ")"], ["owing", "Balance due"], ["overdue", "Overdue"], ["ncs", "NCS on file"]]} value={f} onPick={setF} />
      </FilterBar>
      <Card pad={false}>
        <Table cols={cols} rows={rows} rowKey={(a) => a.familyId} onRow={(a) => setOpen(a.familyId)} initialSort={{ key: "o", dir: -1 }} max={30} />
      </Card>
      <AccountDrawer familyId={open} onClose={() => setOpen(null)} />
    </>
  );
}
