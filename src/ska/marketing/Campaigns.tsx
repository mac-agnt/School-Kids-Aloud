/* Marketing › Campaigns, with Story 6: the Marketing Agent's targeted summer
   camps campaign waiting for Jade's approval. */
import { useMemo, useState } from "react";
import { Btn, Card, Check, Chip, Drawer, Menu, type Tone } from "../../components/ui";
import { CAMPS } from "../seed";
import { can, useSka } from "../store";
import { fillTemplate, varsFor } from "../actions";
import { goTab, setIntent } from "../bridge";
import { RecordLink, Simulated, StageChip, Steps, Table, fmtShort, type Col } from "../ui";
import { empName } from "../derive";
import type { Campaign } from "../types";
import { EXCLUSION_LABEL, STORY_CLASSES, STORY_DRAFT, STORY_ID, perfOf, storyAudience, type Exclusion } from "./perf";
import { approveStory, draftCampaignFor, requestStoryChanges, sendStoryForApproval, sendStoryNow, setCampaignStatus } from "./actions";

export const STATUS: Record<Campaign["status"], [string, Tone]> = {
  draft: ["Draft", "neutral"], awaiting: ["Awaiting approval", "warn"], scheduled: ["Scheduled", "info"], live: ["Live", "ok"], completed: ["Completed", "neutral"],
};
export const ownerName = (o: string) => (o.startsWith("e-") ? empName(o) : o);

function StoryCard() {
  const s = useSka();
  const stored = s.campaigns.find((c) => c.id === STORY_ID);
  const status = stored?.status || "awaiting";
  const [excludeOverdue, setExcludeOverdue] = useState(stored?.audience.includes("overdue") ?? false);
  const [sample, setSample] = useState(0);
  const [asking, setAsking] = useState(false);
  const [note, setNote] = useState("");
  const aud = useMemo(() => storyAudience(s, excludeOverdue), [s, excludeOverdue]);
  const fixed = status === "scheduled" || status === "live" || status === "completed";
  const recipients = fixed && stored ? stored.audienceIds : aud.included;
  const fid = recipients[sample % Math.max(1, recipients.length)];
  const kid = s.children.find((k) => k.familyId === fid && STORY_CLASSES.includes(k.cls));
  const tpl = s.templates.find((t) => t.id === STORY_DRAFT.templateId)!;
  const vars = fid ? { ...varsFor(s, undefined, fid), child: kid?.first || "your child", camp: "Summer Camp 2027", centre: kid?.centreId === "luttrellstown" ? "Luttrellstown" : "Castleknock" } : {};
  const byReason = (["consent", "suppressed", "overdue"] as Exclusion[]).map((r) => [r, aud.excluded.filter((x) => x.reason === r).map((x) => x.familyId)] as const).filter(([, ids]) => ids.length);
  const weeks = CAMPS.filter((c) => c.season === "Summer").length / 2;
  const exec = s.role === "executive";
  const mayMarket = can("marketing", s.role);
  const p = perfOf(s, STORY_ID);
  const stepAt = status === "draft" ? 0 : status === "awaiting" ? 1 : status === "scheduled" ? 2 : 4;
  const [label, tone] = STATUS[status];

  return (
    <Card className="mk-story">
      <div className="mk-story-head">
        <div>
          <span className="mk-by"><i aria-hidden="true" /> Prepared by the Marketing Agent this morning</span>
          <h3>{STORY_DRAFT.name}</h3>
          <p>{STORY_DRAFT.brief}</p>
        </div>
        <Chip tone={tone}>{status === "awaiting" ? (exec ? "Waiting for your approval" : "Waiting for Jade") : label}</Chip>
      </div>
      <div style={{ marginTop: 16 }}>
        <Steps steps={["Drafted by agent", "Approval", "Scheduled", "Sent"]} at={stepAt} />
      </div>

      <div className="mk-story-body">
        <div className="mk-block">
          <h4>Who it goes to</h4>
          <div className="mk-rule">
            Families with a current or starting place at Castleknock or Luttrellstown and a child in 1st to 4th class, who have agreed to hear from us.
          </div>
          <div className="mk-counts">
            <div className="mk-count"><b>{aud.base}</b><span>match the rule</span></div>
            <div className="mk-count is-main"><b>{fixed && stored ? stored.audienceIds.length : aud.included.length}</b><span>will receive it</span></div>
            <div className="mk-count"><b>{aud.excluded.length}</b><span>left out</span></div>
          </div>
          <div className="mk-excl">
            {byReason.map(([r, ids]) => (
              <div key={r} className="mk-excl-row">
                <b>{EXCLUSION_LABEL[r]} ({ids.length})</b>
                <span className="mk-excl-names">
                  {ids.map((id) => <RecordLink key={id} id={id} muted />)}
                </span>
              </div>
            ))}
            {aud.alreadyBooked > 0 && (
              <div className="sk-muted">{aud.alreadyBooked} of them already have a summer week booked. The message offers the weeks they have not booked yet.</div>
            )}
          </div>
          {!fixed && (
            <div className="mk-toggle">
              <Check checked={excludeOverdue} onChange={setExcludeOverdue} label="Leave out families with an overdue balance" />
              <span>Leave out families with an overdue balance ({aud.overdueInAudience || aud.excluded.filter((x) => x.reason === "overdue").length} in this audience)</span>
            </div>
          )}
        </div>

        <div>
          <div className="mk-mail">
            <div className="mk-mail-head">
              <span>To: {fid ? <RecordLink id={fid} /> : "no family"} · Email · {STORY_DRAFT.window}</span>
              <b>{fillTemplate(tpl.subject, vars)}</b>
            </div>
            <div className="mk-mail-body">{fid ? fillTemplate(tpl.body, vars) : "Nobody matches the rule."}</div>
          </div>
          <div className="sk-row" style={{ marginTop: 10 }}>
            <Btn size="sm" variant="ghost" disabled={recipients.length < 2} onClick={() => setSample((n) => n + 1)}>Preview another family</Btn>
            <span className="sk-muted">{weeks} themed weeks, Castleknock and Luttrellstown</span>
          </div>
        </div>
      </div>

      {status === "live" && (
        <div className="mk-results">
          <div className="mk-count"><b>{p.sent}</b><span>sent</span></div>
          <div className="mk-count"><b>{p.opened}</b><span>opened</span></div>
          <div className="mk-count"><b>{p.clicked}</b><span>clicked through</span></div>
          <div className="mk-count"><b>{p.held}</b><span>held for consent</span></div>
        </div>
      )}

      {asking && (
        <div className="sk-field" style={{ marginTop: 14 }}>
          <span className="sk-field-label">What should the agent change?</span>
          <textarea className="sk-input" value={note} onChange={(e) => setNote(e.target.value)} placeholder="For example: send it on Saturday morning instead" style={{ height: 72, padding: "10px 12px" }} />
        </div>
      )}

      <div className="mk-actions">
        {status === "awaiting" || status === "draft" ? (
          exec ? (
            asking ? (
              <>
                <Btn variant="primary" onClick={() => { requestStoryChanges(note.trim()); setAsking(false); setNote(""); }}>Send note to agent</Btn>
                <Btn variant="ghost" onClick={() => setAsking(false)}>Cancel</Btn>
              </>
            ) : (
              <>
                <Btn variant="primary" disabled={!aud.included.length} onClick={() => approveStory(excludeOverdue)}>Approve and schedule</Btn>
                <Btn onClick={() => setAsking(true)}>Ask for changes</Btn>
              </>
            )
          ) : status === "awaiting" && stored ? (
            <span className="sk-muted">Waiting for Jade Singh to approve.</span>
          ) : (
            <Btn variant="primary" disabled={!mayMarket} onClick={() => sendStoryForApproval(excludeOverdue)}>Send to Jade for approval</Btn>
          )
        ) : status === "scheduled" ? (
          <>
            <span className="sk-muted">Scheduled for {STORY_DRAFT.window}.</span>
            <Btn variant="primary" disabled={!mayMarket} onClick={sendStoryNow}>Send now</Btn>
            <Btn variant="ghost" disabled={!exec} onClick={() => setCampaignStatus(STORY_ID, "awaiting")}>Cancel schedule</Btn>
          </>
        ) : (
          <Btn onClick={() => { setIntent("marketing:perf", STORY_ID); goTab("Marketing", "performance"); }}>See results</Btn>
        )}
        <Simulated>Simulated, nothing leaves the demo</Simulated>
      </div>
    </Card>
  );
}

function CampaignDrawer({ id, onClose }: { id: string | null; onClose: () => void }) {
  const s = useSka();
  const c = s.campaigns.find((x) => x.id === id);
  if (!c) return null;
  const p = perfOf(s, c.id);
  return (
    <Drawer open={!!c} onClose={onClose} title={c.name} sub={c.id + " · " + c.channel}>
      <div className="sk-grid" style={{ gap: 16 }}>
        <p className="mk-body" style={{ margin: 0 }}>{c.brief}</p>
        <dl className="sk-facts">
          <div><dt>Status</dt><dd><Chip tone={STATUS[c.status][1]}>{STATUS[c.status][0]}</Chip></dd></div>
          <div><dt>Starts</dt><dd>{fmtShort(c.start)}</dd></div>
          <div><dt>Audience</dt><dd>{c.audience}</dd></div>
          <div><dt>Owner</dt><dd>{ownerName(c.owner)}</dd></div>
          <div><dt>Sent</dt><dd className="sk-num">{p.sent}</dd></div>
          <div><dt>Opened</dt><dd className="sk-num">{p.opened}{p.sent ? " (" + Math.round((p.opened / p.sent) * 100) + "%)" : ""}</dd></div>
        </dl>
        <div>
          <h4 style={{ margin: "0 0 8px", fontSize: 13 }}>Enquiries from this campaign ({p.enquiries.length})</h4>
          {p.enquiries.length === 0 && <p className="sk-muted">None yet.</p>}
          <div className="sk-list">
            {p.enquiries.map((a) => (
              <div key={a.id} className="sk-item">
                <div className="sk-item-main">
                  <div className="sk-item-title"><RecordLink id={a.id} /></div>
                  <div className="sk-item-sub">{a.intake} · received {fmtShort(a.created)}</div>
                </div>
                <StageChip stage={a.stage} />
              </div>
            ))}
          </div>
        </div>
        <p className="sk-muted" style={{ margin: 0 }}>Reach figures before 15 December are simulated. Enquiries are the real application records.</p>
      </div>
    </Drawer>
  );
}

export default function Campaigns() {
  const s = useSka();
  const [open, setOpen] = useState<string | null>(null);
  const list = s.campaigns.filter((c) => c.id !== STORY_ID);
  const mayMarket = can("marketing", s.role);
  const cols: Col<Campaign>[] = [
    { key: "name", label: "Campaign", width: "2.2fr", sort: (c) => c.name, render: (c) => <span style={{ color: "var(--ink)", fontWeight: 500 }}>{c.name}</span> },
    { key: "status", label: "Status", width: "1fr", sort: (c) => c.status, render: (c) => <Chip tone={STATUS[c.status][1]}>{STATUS[c.status][0]}</Chip> },
    { key: "start", label: "Starts", width: ".8fr", sort: (c) => c.start, render: (c) => fmtShort(c.start) },
    { key: "sent", label: "Sent", width: ".6fr", num: true, sort: (c) => perfOf(s, c.id).sent, render: (c) => perfOf(s, c.id).sent || "" },
    { key: "open", label: "Opened", width: ".7fr", num: true, sort: (c) => perfOf(s, c.id).opened, render: (c) => { const p = perfOf(s, c.id); return p.sent ? Math.round((p.opened / p.sent) * 100) + "%" : ""; } },
    { key: "enq", label: "Enquiries", width: ".8fr", num: true, sort: (c) => perfOf(s, c.id).enquiries.length, render: (c) => perfOf(s, c.id).enquiries.length },
    { key: "act", label: "", width: "44px", end: true, render: (c) => (
      <span onClick={(e) => e.stopPropagation()}>
        <Menu label={"Actions for " + c.name} align="end"
          trigger={(o, t) => <button type="button" className="ui-icon-btn" aria-label="More" aria-expanded={o} onClick={t}>⋯</button>}
          items={[
            { label: "Open", onSelect: () => setOpen(c.id) },
            { label: "See results", onSelect: () => { setIntent("marketing:perf", c.id); goTab("Marketing", "performance"); } },
            ...(c.status === "live" && mayMarket ? [{ label: "Mark completed", onSelect: () => setCampaignStatus(c.id, "completed") }] : []),
            ...(c.status === "draft" && mayMarket ? [{ label: "Send to Jade for approval", onSelect: () => setCampaignStatus(c.id, "awaiting") }] : []),
            ...(c.status === "awaiting" && s.role === "executive" ? [{ label: "Approve and schedule", onSelect: () => setCampaignStatus(c.id, "scheduled") }] : []),
            ...(mayMarket ? [{ label: "Copy as a new draft", onSelect: () => draftCampaignFor(c.name, c.audience, c.audienceIds) }] : []),
          ]} />
      </span>
    ) },
  ];
  return (
    <>
      <StoryCard />
      <div className="ui-sec"><h2>All campaigns</h2><span className="ui-sec-meta">{list.length} campaigns · reach before today is simulated</span></div>
      <Card pad={false}>
        <Table cols={cols} rows={list} rowKey={(c) => c.id} onRow={(c) => setOpen(c.id)} initialSort={{ key: "start", dir: -1 }} />
      </Card>
      <CampaignDrawer id={open} onClose={() => setOpen(null)} />
    </>
  );
}
