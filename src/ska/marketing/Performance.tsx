/* Marketing › Performance: each campaign from send to enrolled place,
   with the enquiries linked to their application records. */
import { useMemo, useState } from "react";
import { Card, Chip } from "../../components/ui";
import { useSka } from "../store";
import { takeIntent } from "../bridge";
import { RecordLink, StageChip, Table, fmtShort, type Col } from "../ui";
import type { Campaign } from "../types";
import { perfOf } from "./perf";
import { STATUS } from "./Campaigns";

export default function Performance() {
  const s = useSka();
  const [sel, setSel] = useState<string>(() => takeIntent<string>("marketing:perf") || "CMP-01");
  const c = s.campaigns.find((x) => x.id === sel) || s.campaigns[0];
  const p = perfOf(s, c.id);
  const totals = useMemo(() => {
    const all = s.campaigns.map((x) => perfOf(s, x.id));
    return {
      sent: all.reduce((t, x) => t + x.sent, 0),
      enquiries: all.reduce((t, x) => t + x.enquiries.length, 0),
      offers: all.reduce((t, x) => t + x.offers, 0),
      enrolled: all.reduce((t, x) => t + x.enrolled, 0),
    };
  }, [s]);
  const steps: [string, number][] = [["Sent", p.sent], ["Opened", p.opened], ["Clicked", p.clicked], ["Enquired", p.enquiries.length], ["Offered", p.offers], ["Enrolled", p.enrolled]];
  const max = Math.max(1, p.sent, p.enquiries.length);
  const cols: Col<Campaign>[] = [
    { key: "n", label: "Campaign", width: "2fr", sort: (x) => x.name, render: (x) => <span style={{ color: "var(--ink)", fontWeight: x.id === c.id ? 600 : 500 }}>{x.name}</span> },
    { key: "st", label: "Status", width: "1fr", render: (x) => <Chip tone={STATUS[x.status][1]}>{STATUS[x.status][0]}</Chip> },
    { key: "s", label: "Sent", width: ".6fr", num: true, sort: (x) => perfOf(s, x.id).sent, render: (x) => perfOf(s, x.id).sent },
    { key: "o", label: "Open rate", width: ".7fr", num: true, render: (x) => { const q = perfOf(s, x.id); return q.sent ? Math.round((q.opened / q.sent) * 100) + "%" : ""; } },
    { key: "e", label: "Enquiries", width: ".7fr", num: true, sort: (x) => perfOf(s, x.id).enquiries.length, render: (x) => perfOf(s, x.id).enquiries.length },
    { key: "f", label: "Offers", width: ".6fr", num: true, render: (x) => perfOf(s, x.id).offers },
    { key: "r", label: "Enrolled", width: ".6fr", num: true, render: (x) => perfOf(s, x.id).enrolled },
  ];
  return (
    <>
      <div className="sk-grid is-4" style={{ marginBottom: 16 }}>
        <Card><div className="ui-stat"><span className="ui-stat-label">Messages sent</span><b className="ui-stat-value">{totals.sent.toLocaleString("en-IE")}</b><span className="ui-stat-note">All campaigns</span></div></Card>
        <Card><div className="ui-stat"><span className="ui-stat-label">Enquiries from campaigns</span><b className="ui-stat-value">{totals.enquiries}</b><span className="ui-stat-note">Linked application records</span></div></Card>
        <Card><div className="ui-stat"><span className="ui-stat-label">Offers made</span><b className="ui-stat-value">{totals.offers}</b><span className="ui-stat-note">To campaign enquiries</span></div></Card>
        <Card><div className="ui-stat"><span className="ui-stat-label">Places filled</span><b className="ui-stat-value">{totals.enrolled}</b><span className="ui-stat-note">Enrolled so far</span></div></Card>
      </div>
      <Card pad={false}>
        <Table cols={cols} rows={s.campaigns} rowKey={(x) => x.id} onRow={(x) => setSel(x.id)} />
      </Card>
      <div className="ui-sec"><h2>{c.name}</h2><span className="ui-sec-meta">From first send to enrolled place</span></div>
      <div className="sk-grid is-main">
        <Card title="Funnel" meta={p.sent ? "Reach figures are simulated; enquiries onward are real records" : "Nothing sent yet"}>
          <div className="mk-funnel">
            {steps.map(([l, n]) => (
              <div key={l} className="mk-funnel-row">
                <span>{l}</span>
                <span className="mk-funnel-bar"><span style={{ width: (n / max) * 100 + "%" }} /></span>
                <b>{n}</b>
              </div>
            ))}
          </div>
        </Card>
        <Card title={"Enquiries (" + p.enquiries.length + ")"} meta="Open one to see the application">
          {p.enquiries.length === 0 && <p className="sk-muted" style={{ margin: 0 }}>No enquiries linked to this campaign yet.</p>}
          <div className="sk-list">
            {p.enquiries.map((a) => (
              <div key={a.id} className="sk-item">
                <div className="sk-item-main">
                  <div className="sk-item-title"><RecordLink id={a.id} /></div>
                  <div className="sk-item-sub">{a.intake} · {fmtShort(a.created)}</div>
                </div>
                <StageChip stage={a.stage} />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}
