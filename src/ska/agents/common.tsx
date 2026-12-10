/* Small shared pieces for the agent, approvals and activity screens:
   an agent's face by id or name, and a link for any record reference. */
import type { ReactNode } from "react";
import AgentFace from "../../components/AgentFace";
import { AGENT_DEFS } from "../../logic/data";
import { useSka, type SkaState } from "../store";
import { goRecords, goTab, goWork, openRecord } from "../bridge";
import { childName, familyLabel, app as appOf, emp } from "../derive";
import { centreById } from "../seed";
import type { SkaAgent } from "../types";

type Def = { id: string; name: string; shape?: string; tint?: string };
const defs = AGENT_DEFS as unknown as Def[];

/** The SKA agent for a Pulse agent id or a display name. */
export function skaAgent(s: SkaState, idOrName?: string): SkaAgent | undefined {
  if (!idOrName) return undefined;
  const k = idOrName.trim().toLowerCase();
  return s.agents.find((a) => a.id === k || a.name.toLowerCase() === k);
}
/** The face to draw: the Pulse agent's own face when it exists, the SKA seed's otherwise. */
export function faceOf(a: SkaAgent): { shape: string; tint: string } {
  const d = defs.find((x) => x.id === a.id || x.name === a.name);
  return { shape: d?.shape || a.shape, tint: d?.tint || a.tint };
}
export function agentState(s: SkaState, a: SkaAgent): string {
  if (a.paused) return "idle";
  if (s.proposals.some((p) => p.agentId === a.id && p.status === "pending")) return "waiting";
  return "working";
}
export function Face({ agent, size = 26, hero }: { agent: SkaAgent; size?: number; hero?: boolean }) {
  const s = useSka();
  const f = faceOf(agent);
  return <AgentFace shape={f.shape} tint={f.tint} state={agentState(s, agent)} size={size} look={hero ? "hero" : "flat"} greet={false} />;
}

/** True for ids the record drawer can open. */
export const isRecordId = (ref?: string) => !!ref && /^(FAM-|CH-|ENQ-|e-\d)/.test(ref);

export function refLabel(s: SkaState, ref: string): string {
  if (ref.startsWith("FAM-")) return familyLabel(s, ref) || ref;
  if (ref.startsWith("CH-")) return childName(s, ref) || ref;
  if (ref.startsWith("ENQ-")) {
    const a = appOf(s, ref);
    return a ? ref + " · " + childName(s, a.childId) : ref;
  }
  if (ref.startsWith("e-")) {
    const e = emp(s, ref);
    return e ? e.first + " " + e.last : ref;
  }
  if (ref.startsWith("LV-")) return "Leave " + ref;
  if (ref.startsWith("DUP-")) return "Possible duplicate " + ref;
  if (ref.startsWith("POL-")) return s.policies.find((p) => p.id === ref)?.title || ref;
  const c = centreById(ref);
  if (c) return c.name;
  return ref;
}

/** Any reference: records open the drawer, everything else goes to the tab where it lives. */
export function RefLink({ refId, children }: { refId?: string; children?: ReactNode }) {
  const s = useSka();
  if (!refId) return null;
  const label = children ?? refLabel(s, refId);
  const go = () => {
    if (isRecordId(refId)) return openRecord(refId);
    if (refId.startsWith("LV-")) return goTab("People", "leave");
    if (refId.startsWith("DUP-")) return goRecords("linked");
    if (refId.startsWith("POL-")) return goTab("Childcare", "compliance");
    if (refId.startsWith("CMP-")) return goTab("Marketing", "campaigns");
    if (refId.startsWith("AUT-")) return goWork("automations");
    if (centreById(refId)) return goTab("Childcare", "centres");
  };
  return (
    <button type="button" className="sk-link" onClick={(e) => { e.stopPropagation(); go(); }}>
      {label}
    </button>
  );
}

export const clock = (iso: string) => iso.slice(11, 16);
export function whenLabel(iso: string, today: string) {
  const d = iso.slice(0, 10);
  if (d === today) return clock(iso);
  const M = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const dt = new Date(d + "T12:00:00Z");
  return dt.getUTCDate() + " " + M[dt.getUTCMonth()] + (iso.length > 10 ? ", " + clock(iso) : "");
}
