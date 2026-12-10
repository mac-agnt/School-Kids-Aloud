/* What the School Kids Aloud agents propose, waiting on a person. Pending
   first, then decided. Cover goes to the centre manager and merges go to a
   field-by-field review; nothing here reassigns staff or merges records. */
import type { CSSProperties } from "react";
import { Btn, Card, Chip, SectionHead } from "../../components/ui";
import { pauseAgent } from "../actions";
import { toast, useSka } from "../store";
import { DEMO_DATE } from "../seed";
import { approveProposal, declineProposal, openRouted, type Routed } from "./actions";
import { Face, RefLink, skaAgent, whenLabel } from "./common";
import "../automations/automations.css";

const KIND: Record<string, string> = {
  offer: "Place offer", cover: "Staff cover", campaign: "Campaign", registration: "Registration", comms: "Parent email", leave: "Leave", merge: "Possible duplicate", policy: "Policy reminder",
};
const WHO_DECIDES: Record<string, string> = {
  cover: "Approving sends it to the centre manager, who confirms who covers.",
  merge: "Approving opens a field-by-field review. Nothing merges by itself.",
  offer: "Approving holds the place for 7 days. The offer is sent separately.",
};

export default function SkaApprovals() {
  const s = useSka();
  const all = s.proposals as Routed[];
  const pending = all.filter((p) => p.status === "pending");
  const decided = all.filter((p) => p.status !== "pending");
  const rows = [...pending, ...decided];
  return (
    <>
      <SectionHead title="From the School Kids Aloud agents" meta={pending.length + " waiting · " + decided.length + " decided"} />
      <div className="sa-ap">
        {rows.map((p, i) => {
          const ag = skaAgent(s, p.agentId);
          const held = !!ag?.paused && p.status === "pending";
          return (
            <Card key={p.id} className={"sa-ap-card" + (p.status !== "pending" ? " is-decided" : "")} style={{ "--i": i } as CSSProperties}>
              <div className={"sa-ap-row" + (p.status !== "pending" ? " is-decided" : "")}>
                {ag && <Face agent={ag} size={34} />}
                <div className="sa-ap-main">
                  <div className="sa-ap-title">
                    <b>{p.title}</b>
                    <Chip tone={p.status === "pending" ? (held ? "neutral" : "warn") : p.status === "approved" ? "ok" : "neutral"} dot>
                      {p.status === "pending" ? (held ? "Held, agent paused" : p.routedTo ? "With " + p.routedTo : "Waiting on you") : p.status === "approved" ? "Approved" : "Declined"}
                    </Chip>
                  </div>
                  <p>{p.detail}</p>
                  {p.status === "pending" && WHO_DECIDES[p.kind] && <p>{WHO_DECIDES[p.kind]}</p>}
                  <div className="sa-ap-meta">
                    <span>{KIND[p.kind] || p.kind}</span>
                    <span>{ag ? ag.name : p.agentId}</span>
                    <span>{whenLabel(p.created, DEMO_DATE)}</span>
                    {p.ref && <span>Touches <RefLink refId={p.ref} /></span>}
                  </div>
                </div>
                <div className="sa-ap-actions">
                  {p.status !== "pending" ? null : held && ag ? (
                    <Btn size="sm" onClick={() => { pauseAgent(ag.id, false); toast("Resumed " + ag.name); }}>Resume agent</Btn>
                  ) : p.routedTo ? (
                    <Btn size="sm" onClick={() => openRouted(p)}>Open</Btn>
                  ) : (
                    <>
                      <Btn size="sm" variant="ghost" onClick={() => declineProposal(p.id)}>Decline</Btn>
                      <Btn size="sm" variant="primary" onClick={() => approveProposal(p.id)}>Approve</Btn>
                    </>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </>
  );
}
