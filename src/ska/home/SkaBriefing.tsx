/* Home's briefing cards: what needs Jade this morning, each with one action.
   Computed from the shared records, so acting anywhere clears the card. */
import type { CSSProperties } from "react";
import { Btn, Card } from "../../components/ui";
import { goDashboard, goRecords, goTab, openRecord } from "../bridge";
import { useSka } from "../store";
import { ackGaps, centreName, centrePlaces, child, groupPlaces, regProgress, staffingExceptions, waitlist } from "../derive";
import { DEMO_DATE, WEEK, fmtDate } from "../seed";
import { STORY_DRAFT, STORY_ID } from "../marketing/perf";

type Item = { key: string; tone: string; title: string; sub: string; act: string; run: () => void };

export default function SkaBriefing({ i = 0 }: { i?: number }) {
  const s = useSka();
  const items: Item[] = [];
  const gap = staffingExceptions(s, WEEK.filter((d) => d >= DEMO_DATE))[0];
  if (gap) items.push({ key: "cover", tone: "var(--warn)", title: centreName(gap.centreId) + " is a staff short on " + fmtDate(gap.date, true),
    sub: gap.kids + " children, " + gap.staff + " of " + gap.required + " staff from " + gap.window.split(" to ")[0] + ". Cover options ranked; the manager confirms.", act: "Review cover", run: () => goTab("People", "rotas") });
  const bb = centrePlaces(s, "broombridge");
  const top = waitlist(s, "broombridge", "afterschool", "January 2027")[0];
  if (bb.available > 0 && top) items.push({ key: "place", tone: "var(--accent)", title: bb.available + " Broombridge places free for January",
    sub: (child(s, top.app.childId)?.first || "") + " " + (child(s, top.app.childId)?.last || "") + " is first on the waiting list. Approve the offer to hold a place.", act: "Review offer", run: () => goTab("Admissions", "waitlists") });
  // The Marketing Agent's summer-camps draft waits for Jade until she approves it (Story 6).
  const story = s.campaigns.find((c) => c.id === STORY_ID);
  const camp = story ? (story.status === "awaiting" || story.status === "draft" ? story : null) : { name: STORY_DRAFT.name } as { name: string };
  const other = s.campaigns.find((c) => c.id !== STORY_ID && c.status === "awaiting");
  const pick = camp || other;
  if (pick) items.push({ key: "camp", tone: "var(--sk-pink)", title: "Campaign waiting for your yes: " + pick.name,
    sub: "Current families with consent only. Nothing is sent until you approve it.", act: "Review campaign", run: () => goTab("Marketing", "campaigns") });
  const regs = s.registrations.filter((r) => r.status !== "approved");
  const ready = regs.filter((r) => regProgress(s, r).done).length;
  if (regs.length) items.push({ key: "reg", tone: "var(--sk-teal)", title: regs.length + " registrations outstanding",
    sub: (ready ? ready + " complete and ready to approve. " : "") + "Each opened prefilled from the enquiry.", act: "Open", run: () => goTab("Admissions", "registration") });
  const ack = ackGaps(s, "POL-02");
  if (ack.missing.length) items.push({ key: "ack", tone: "var(--sk-orange)", title: ack.missing.length + " families yet to acknowledge " + ack.policy.title,
    sub: "Reminder drafted by the Compliance Agent. Nothing goes until you approve it.", act: "Review", run: () => goTab("Childcare", "compliance") });
  const dup = s.duplicates.filter((d) => d.status === "open").length;
  if (dup) items.push({ key: "dup", tone: "var(--dim)", title: dup + " possible duplicate records", sub: "Matched on email or phone. A person decides; nothing merges by itself.", act: "Review", run: () => goRecords("linked") });
  const g = groupPlaces(s);
  return (
    <Card className="hm-w ska-brief" style={{ "--i": i } as CSSProperties} title="Your briefing" meta={fmtDate(DEMO_DATE, true) + " · " + g.available + " of " + g.capacity + " January places free"}
      actions={<Btn size="sm" variant="ghost" onClick={() => goDashboard("executive")}>Executive view</Btn>}>
      <div className="ska-brief-list">
        {items.length === 0 && <p className="sk-muted">Nothing needs you right now.</p>}
        {items.slice(0, 6).map((x) => (
          <div key={x.key} className="ska-brief-item" style={{ "--c": x.tone } as CSSProperties}>
            <i aria-hidden="true" />
            <div>
              <b>{x.title}</b>
              <p>{x.sub}</p>
            </div>
            <Btn size="sm" onClick={x.run}>{x.act}</Btn>
          </div>
        ))}
      </div>
      {top && <button type="button" className="sk-link ska-brief-foot" onClick={() => openRecord(top.app.id)}>Open {child(s, top.app.childId)?.first}'s record</button>}
    </Card>
  );
}
