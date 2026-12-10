/* The School Kids Aloud sections in Agents › Team's details column: what the
   agent does and may touch, what it never does, its instructions and a pause,
   what it ran, what waits on you, and one worked conversation.
   Mounted inside AgentDetails, using that column's own Fold. */
import { useEffect, useState, type ComponentType, type CSSProperties, type ReactNode } from "react";
import { Btn, Chip } from "../../components/ui";
import { AGENT_DEFS } from "../../logic/data";
import { useSka, type SkaState } from "../store";
import { pauseAgent, setInstructions } from "../actions";
import { toast } from "../store";
import { centrePlaces, coverage, ackGaps, matchReasons, waitlist, MATCH_RULES, childName, familyLabel, staffingExceptions } from "../derive";
import { CENTRES, DEMO_DATE, WEEK } from "../seed";
import { approveProposal, declineProposal, type Routed } from "./actions";
import { Face, RefLink, clock, skaAgent, whenLabel } from "./common";
import "../automations/automations.css";
import type { SkaAgent } from "../types";

type FoldProps = { title: string; meta?: string; open: boolean; onToggle: () => void; style?: CSSProperties; children?: ReactNode };
type Def = { id: string; name: string; shape?: string; tint?: string };

/** Which SKA agent the Pulse details column is showing. */
export function useSkaAgentFor(agent: { name?: string; shape?: string; tint?: string }): SkaAgent | undefined {
  const s = useSka();
  const d = (AGENT_DEFS as unknown as Def[]).find((x) => x.name === agent.name && (!agent.shape || x.shape === agent.shape)) ||
    (AGENT_DEFS as unknown as Def[]).find((x) => x.name === agent.name);
  return skaAgent(s, d?.id) || skaAgent(s, agent.name);
}

export default function SkaAgentFolds({ agent, Fold, fold, start = 0 }: {
  agent: { name?: string; shape?: string; tint?: string };
  Fold: ComponentType<FoldProps>;
  fold: (t: string) => { open: boolean; onToggle: () => void };
  start?: number;
}) {
  const s = useSka();
  const a = useSkaAgentFor(agent);
  const [draft, setDraft] = useState(a?.instructions || "");
  useEffect(() => setDraft(a?.instructions || ""), [a?.id, a?.instructions]);
  if (!a) return null;
  let i = start;
  const st = () => ({ "--i": i++ } as CSSProperties);

  const pending = s.proposals.filter((p) => p.agentId === a.id && p.status === "pending") as Routed[];
  const autos = s.automations.filter((x) => x.agentId === a.id);
  const runs = [
    ...s.log.filter((e) => e.who === a.name).map((e) => ({ at: e.at, text: e.text, ref: e.ref })),
    ...autos.flatMap((x) => x.runs.map((r) => ({ at: r.at, text: x.name + ": " + r.result, ref: r.ref }))),
  ]
    .sort((x, y) => y.at.localeCompare(x.at))
    .slice(0, 6);
  const convo = conversation(s, a);

  return (
    <>
      <Fold title="Responsibilities and access" meta={a.duties.length + " duties"} {...fold("SKA: Responsibilities")} style={st()}>
        <div className="sa-mini">
          <p className="sk-muted" style={{ margin: 0 }}>{a.role}</p>
          <ul className="sa-list">{a.duties.map((d) => <li key={d}>{d}</li>)}</ul>
          <b className="sk-field-label">Can read and write</b>
          <div className="sa-chips">{a.scope.map((x) => <span key={x} className="sk-tag">{x}</span>)}</div>
          <b className="sk-field-label">Connected records</b>
          <div className="sa-chips">{a.records.map((x) => <span key={x} className="sk-tag is-sim">{x}</span>)}</div>
          <b className="sk-field-label">Never does</b>
          <ul className="sa-list is-never">{a.never.map((d) => <li key={d}>{d}</li>)}</ul>
        </div>
      </Fold>

      <Fold title="Pause and instructions" meta={a.paused ? "Paused" : "Running"} {...fold("SKA: Pause")} style={st()}>
        <div className="sa-mini">
          <div className={"sa-pause" + (a.paused ? " is-paused" : "")}>
            <span>
              <b>{a.paused ? "Paused" : "Running"}</b>
              <small>{a.paused ? "Its proposals are held and nothing new is drafted." : "Drafts and proposes. People decide."}</small>
            </span>
            <Btn size="sm" variant={a.paused ? "primary" : "secondary"} onClick={() => { pauseAgent(a.id, !a.paused); toast((a.paused ? "Resumed " : "Paused ") + a.name, a.paused ? "ok" : "info"); }}>
              {a.paused ? "Resume" : "Pause"}
            </Btn>
          </div>
          <label className="sk-field">
            <span className="sk-field-label">Instructions</span>
            <textarea className="sa-instr" value={draft} onChange={(e) => setDraft(e.target.value)} />
          </label>
          <div className="sk-row">
            <Btn size="sm" variant="primary" disabled={draft.trim() === a.instructions || !draft.trim()} onClick={() => { setInstructions(a.id, draft.trim()); toast("Instructions saved for " + a.name); }}>
              Save instructions
            </Btn>
            <Btn size="sm" variant="ghost" disabled={draft === a.instructions} onClick={() => setDraft(a.instructions)}>Undo changes</Btn>
          </div>
        </div>
      </Fold>

      <Fold title="Waiting on you" meta={pending.length ? pending.length + " to decide" : "Nothing waiting"} {...fold("SKA: Waiting")} style={st()}>
        <div className="sa-mini">
          {pending.map((p) => (
            <div key={p.id} className="sa-prop">
              <b>{p.title}</b>
              <p>{p.detail}</p>
              {p.ref && <span className="sk-muted">Touches <RefLink refId={p.ref} /></span>}
              {a.paused ? (
                <Chip tone="warn">Held while paused</Chip>
              ) : p.routedTo ? (
                <Chip tone="info">With {p.routedTo}</Chip>
              ) : (
                <div className="sk-row">
                  <Btn size="sm" variant="primary" onClick={() => approveProposal(p.id)}>Approve</Btn>
                  <Btn size="sm" variant="ghost" onClick={() => declineProposal(p.id)}>Decline</Btn>
                </div>
              )}
            </div>
          ))}
          {!pending.length && <p className="sk-muted" style={{ margin: 0 }}>Nothing from {a.name} is waiting for a decision.</p>}
        </div>
      </Fold>

      <Fold title="Runs and activity" meta={autos.length ? autos.length + " automation" + (autos.length === 1 ? "" : "s") : undefined} {...fold("SKA: Runs")} style={st()}>
        <div className="sa-mini">
          {runs.map((r, k) => (
            <div key={k} className="sa-runrow">
              <span className="sk-num">{whenLabel(r.at, DEMO_DATE)}</span>
              <span>
                {r.text}
                {r.ref && <> · <RefLink refId={r.ref} /></>}
              </span>
            </div>
          ))}
          {!runs.length && <p className="sk-muted" style={{ margin: 0 }}>No runs yet.</p>}
        </div>
      </Fold>

      <Fold title="Example conversation" meta="How it answers" {...fold("SKA: Example")} style={st()}>
        <div className="sa-convo">
          {convo.map((m, k) =>
            m.you ? (
              <div key={k} className="sa-msg is-you">{m.text}</div>
            ) : (
              <div key={k} className="sa-msg is-agent">
                <span><Face agent={a} size={18} /></span>
                <span>{m.text}</span>
              </div>
            ),
          )}
          <span className="sk-muted">Built from today's records at {clock(DEMO_DATE + "T14:25")}.</span>
        </div>
      </Fold>
    </>
  );
}

type Msg = { you?: boolean; text: ReactNode };
function conversation(s: SkaState, a: SkaAgent): Msg[] {
  switch (a.id) {
    case "admissions": {
      const top = waitlist(s, "broombridge", "afterschool", "January 2027")[0]?.app;
      const who = top ? familyLabel(s, top.familyId) : "the top family";
      const rules = MATCH_RULES.filter((r) => r.on).map((r) => r.label.toLowerCase()).join("; ");
      return [
        { you: true, text: "Why is " + who + " first for Broombridge?" },
        { text: <>The rules you set are: {rules}. For {top ? <RefLink refId={top.id}>{childName(s, top.childId)}</RefLink> : who}: {top ? matchReasons(s, top).join(". ") : "no family is waiting"}.</> },
        { you: true, text: "Can you just offer them the place?" },
        { text: "I can't decide who gets a place. It's in Approvals for you. Once you approve, the place is held for 7 days and I draft the offer for you to send." },
      ];
    }
    case "capacity": {
      const rows = CENTRES.map((c) => [c.name.split(" ")[0], centrePlaces(s, c.id).available] as const);
      const total = rows.reduce((t, r) => t + r[1], 0);
      return [
        { you: true, text: "How many January places are free?" },
        { text: total + " afterschool places across the five centres: " + rows.map((r) => r[0] + " " + r[1]).join(", ") + ". Preschool is counted separately." },
        { you: true, text: "Fill them from the waiting list." },
        { text: "I've ranked the waiting families for each free place. Staff approve every offer, so each one is waiting in Approvals." },
      ];
    }
    case "parentcomms": {
      return [
        { you: true, text: "What goes in Ella Whelan's welcome pack?" },
        { text: "Her start date, days, collection group and what to bring, plus the policies to acknowledge. All of it comes from her registration, so her parents don't fill anything in again." },
        { you: true, text: "Add her medication note too." },
        { text: "I leave medical details out of emails. The centre has them on her record, and her parents can check them in the portal." },
      ];
    }
    case "workforce": {
      const cov = coverage(s, "castleknock", "2026-12-16");
      const worst = cov.gaps[0];
      return [
        { you: true, text: "Are we covered at Castleknock on Wednesday?" },
        {
          text: worst
            ? cov.kids + " children are expected. From " + cov.window + " there are " + worst.staff + " staff on and the configured rule needs " + worst.required + ". I've found three people who could cover."
            : "Yes. " + cov.kids + " children expected and the rota meets the configured rule all afternoon.",
        },
        { you: true, text: "Put Jess on it." },
        { text: "Gráinne confirms any reassignment. I've sent her the options. A calculated ratio is a guide, not proof of compliance." },
      ];
    }
    case "compliance": {
      const g = ackGaps(s, "POL-02");
      return [
        { you: true, text: "Who hasn't acknowledged the new Collection Policy?" },
        { text: g.missing.length + " of " + g.audience + " enrolled families haven't acknowledged version " + g.policy.version + ". I've drafted a reminder for your approval." },
        { you: true, text: "So are we compliant?" },
        { text: "I can show the gaps and the evidence by centre. Whether a centre meets its obligations is for you and the inspector, not me." },
      ];
    }
    case "marketing": {
      const ok = s.families.filter((f) => f.marketingConsent && !f.suppressed).length;
      const out = s.families.length - ok;
      return [
        { you: true, text: "Who would a January places email reach?" },
        { text: ok + " families have marketing consent. " + out + " are left out because they haven't opted in or asked not to be contacted." },
        { you: true, text: "Send it today." },
        { text: "It's ready for your approval in Marketing. Nothing goes out until you approve it." },
      ];
    }
    default: {
      const pend = s.proposals.filter((p) => p.status === "pending").length;
      const gaps = staffingExceptions(s, WEEK).length;
      return [
        { you: true, text: "What needs me today?" },
        { text: pend + " decisions from the agents, " + gaps + " staffing gap" + (gaps === 1 ? "" : "s") + " this week, and the Broombridge places. Everything else is moving." },
        { you: true, text: "Approve the lot." },
        { text: "Each one needs its own decision, and some go to the person who confirms them. I'll take you through them one at a time in Approvals." },
      ];
    }
  }
}
