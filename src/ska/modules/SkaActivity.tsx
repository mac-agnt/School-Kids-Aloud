/* Activity: the audit trail of everything that happened in the shared records,
   who did it (a person, an agent or the system) and what it touched.
   The top bar's control picks the view: Everything, Team activity, Agents or
   Exceptions. Exceptions also lists what is open right now and where to fix it. */
import { useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { Avatar, Btn, Card, Chip, Empty, PageHead, SearchField, SectionHead, type Tone } from "../../components/ui";
import { useSka, type SkaState } from "../store";
import { goRecords, goTab, openRecord } from "../bridge";
import { DEMO_DATE, WEEK, addDays, centreById } from "../seed";
import { childName, familyLabel, staffingExceptions } from "../derive";
import { CentreSwitcher, Pills, inCentre } from "../ui";
import { Face, RefLink, clock, refLabel, skaAgent } from "../agents/common";
import "../automations/automations.css";
import type { LogEvent } from "../types";

type Tab = "all" | "people" | "ai" | "attention";
type Kind = "any" | LogEvent["kind"] | "access";

const TITLES: Record<Tab, string> = { all: "Everything", people: "Team activity", ai: "Agents", attention: "Exceptions" };
const KIND_LABEL: Record<string, string> = { team: "Team", agent: "Agent", system: "System", exception: "Exception", parent: "Parent", access: "Restricted access" };
const KIND_TONE: Record<string, Tone> = { team: "neutral", agent: "accent", system: "info", exception: "warn", parent: "ok", access: "warn" };

const isAccess = (e: LogEvent) => e.text.startsWith("Viewed restricted");
const kindOf = (e: LogEvent): Kind => (isAccess(e) ? "access" : e.kind);

function inTab(s: SkaState, e: LogEvent, tab: Tab) {
  if (tab === "people") return (e.kind === "team" || e.kind === "parent") && !isAccess(e);
  if (tab === "ai") return e.kind === "agent" || !!skaAgent(s, e.who);
  if (tab === "attention") return e.kind === "exception";
  return true;
}

export default function SkaActivity({ tab }: { tab: string }) {
  const s = useSka();
  const t = (["all", "people", "ai", "attention"].includes(tab) ? tab : "all") as Tab;
  const [q, setQ] = useState("");
  const [kind, setKind] = useState<Kind>("any");

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return s.log
      .filter((e) => inTab(s, e, t))
      .filter((e) => inCentre(s.centre, e.centreId))
      .filter((e) => kind === "any" || kindOf(e) === kind)
      .filter((e) => !needle || (e.text + " " + e.who + " " + (e.ref ? refLabel(s, e.ref) : "")).toLowerCase().includes(needle))
      .slice()
      .sort((a, b) => b.at.localeCompare(a.at));
  }, [s, t, q, kind]);

  const today = s.log.filter((e) => e.at.startsWith(DEMO_DATE)).length;
  const agentN = s.log.filter((e) => e.kind === "agent").length;
  const open = exceptions(s).filter((x) => inCentre(s.centre, x.centreId));
  const kinds: [Kind, ReactNode][] = [["any", "All kinds"], ...(Array.from(new Set(s.log.filter((e) => inTab(s, e, t)).map(kindOf))).map((k) => [k, KIND_LABEL[k]] as [Kind, ReactNode]))];

  // Group by day, newest first.
  const days: { day: string; items: LogEvent[] }[] = [];
  rows.forEach((e) => {
    const d = e.at.slice(0, 10);
    const g = days[days.length - 1];
    if (g && g.day === d) g.items.push(e);
    else days.push({ day: d, items: [e] });
  });

  return (
    <div className="sk-page">
      <PageHead title={TITLES[t]} sub={`${today} events today · ${agentN} by agents · ${open.length} open exception${open.length === 1 ? "" : "s"}`} />

      {t === "attention" && (
        <>
          <SectionHead title="Open now" meta="Each one goes to the person who can fix it" />
          <div className="sa-exc">
            {open.map((x, i) => (
              <Card key={x.id} style={{ "--i": i } as CSSProperties}>
                <div className="sa-exc-row">
                  <div className="sa-ap-main">
                    <div className="sa-ap-title">
                      <b>{x.title}</b>
                      <Chip tone={x.tone} dot>{x.kind}</Chip>
                    </div>
                    <p>{x.detail}</p>
                    {x.centreId && <div className="sa-ap-meta"><span>{centreById(x.centreId)?.name}</span></div>}
                  </div>
                  <Btn size="sm" variant="primary" onClick={x.go}>{x.action}</Btn>
                </div>
              </Card>
            ))}
            {!open.length && (
              <Card>
                <Empty title="Nothing open" sub="No staffing gaps, missing check-outs, held emails, expiring offers or possible duplicates for this view." />
              </Card>
            )}
          </div>
          <SectionHead title="Exception history" meta="Every exception the system or an agent raised" />
        </>
      )}

      <div className="sk-filters">
        <SearchField value={q} onChange={setQ} placeholder="Search the audit trail" />
        <CentreSwitcher />
      </div>
      {kinds.length > 2 && (
        <div className="sk-filters">
          <Pills items={kinds} value={kind} onPick={setKind} />
        </div>
      )}

      {days.map((g) => (
        <section key={g.day}>
          <SectionHead title={dayTitle(g.day)} meta={g.items.length + " event" + (g.items.length === 1 ? "" : "s")} />
          <Card pad={false}>
            <div className="sa-act">
              {g.items.map((e, i) => (
                <Row key={e.id} e={e} i={i} />
              ))}
            </div>
          </Card>
        </section>
      ))}
      {!rows.length && (
        <Card>
          <Empty title="Nothing matches" sub="Try another centre, kind or search." action={<Btn size="sm" onClick={() => { setQ(""); setKind("any"); }}>Clear filters</Btn>} />
        </Card>
      )}
    </div>
  );
}

function Row({ e, i }: { e: LogEvent; i: number }) {
  const s = useSka();
  const ag = skaAgent(s, e.who);
  const k = kindOf(e);
  return (
    <div className="sa-act-row" style={{ animationDelay: Math.min(i, 12) * 25 + "ms" }}>
      <span className="sa-act-time">{clock(e.at)}</span>
      <span className="sa-act-who">{ag ? <Face agent={ag} size={24} /> : <Avatar name={e.who} size={24} />}</span>
      <span className="sa-act-text">
        {e.text}
        <small>
          <b>{e.who}</b>
          {e.ref && <> · <RefLink refId={e.ref} /></>}
          {e.centreId && " · " + (centreById(e.centreId)?.name || "")}
        </small>
      </span>
      <Chip tone={KIND_TONE[k]}>{KIND_LABEL[k]}</Chip>
    </div>
  );
}
function dayTitle(d: string) {
  if (d === DEMO_DATE) return "Today";
  if (d === addDays(DEMO_DATE, -1)) return "Yesterday";
  const dt = new Date(d + "T12:00:00");
  return dt.toLocaleDateString("en-IE", { weekday: "long", day: "numeric", month: "long" });
}

/* ── what is open right now ────────────────────────────────────────────── */
type Exc = { id: string; kind: string; tone: Tone; title: string; detail: string; centreId?: string; action: string; go: () => void };
export function exceptions(s: SkaState): Exc[] {
  const out: Exc[] = [];
  staffingExceptions(s, WEEK.filter((d) => d >= DEMO_DATE)).forEach((g) => {
    const c = centreById(g.centreId)!;
    out.push({
      id: "gap-" + g.centreId + g.date, kind: "Staffing gap", tone: "warn", centreId: g.centreId,
      title: c.name.split(" ")[0] + ", " + new Date(g.date + "T12:00:00").toLocaleDateString("en-IE", { weekday: "long", day: "numeric", month: "short" }),
      detail: g.kids + " children expected. " + g.staff + " staff on from " + g.window + " where the configured rule needs " + g.required + ". The manager confirms any cover.",
      action: "Open rota", go: () => goTab("People", "rotas"),
    });
  });
  s.attendance
    .filter((a) => a.date < DEMO_DATE && a.state === "in" && !a.outAt)
    .forEach((a) => {
      const ch = s.children.find((c) => c.id === a.childId);
      out.push({
        id: "out-" + a.childId + a.date, kind: "Missing check-out", tone: "warn", centreId: ch?.centreId,
        title: "No check-out time for " + childName(s, a.childId),
        detail: "Checked in on " + new Date(a.date + "T12:00:00").toLocaleDateString("en-IE", { weekday: "long" }) + " with no check-out recorded. A member of staff confirms the time; nothing is inferred.",
        action: "Open child", go: () => openRecord(a.childId),
      });
    });
  const heldMarketing = s.comms.filter((c) => c.kind === "marketing" && c.status === "draft");
  if (heldMarketing.length)
    out.push({
      id: "held", kind: "Held email", tone: "info", title: heldMarketing.length + " marketing email" + (heldMarketing.length === 1 ? "" : "s") + " held",
      detail: "Held because the famil" + (heldMarketing.length === 1 ? "y has" : "ies have") + " not given marketing consent: " + heldMarketing.slice(0, 3).map((c) => familyLabel(s, c.familyId)).join(", ") + ".",
      action: "Open communications", go: () => goTab("Marketing", "communications"),
    });
  s.offers
    .filter((o) => (o.status === "sent" || o.status === "reserved") && o.expires <= addDays(DEMO_DATE, 3))
    .forEach((o) => {
      const a = s.applications.find((x) => x.id === o.appId);
      out.push({
        id: "off-" + o.id, kind: "Offer expiring", tone: "warn", centreId: o.centreId,
        title: "Offer for " + (a ? childName(s, a.childId) : o.appId) + " expires " + new Date(o.expires + "T12:00:00").toLocaleDateString("en-IE", { weekday: "short", day: "numeric", month: "short" }),
        detail: "If the family doesn't answer, the place goes back to the waiting list.",
        action: "Open offers", go: () => goTab("Admissions", "offers"),
      });
    });
  s.duplicates
    .filter((d) => d.status === "open")
    .forEach((d) => {
      out.push({
        id: d.id, kind: "Possible duplicate", tone: "info",
        title: familyLabel(s, d.a) + " and " + familyLabel(s, d.b),
        detail: d.reason + " Nothing is merged without a person checking each field.",
        action: "Review", go: () => goRecords("linked"),
      });
    });
  return out;
}

