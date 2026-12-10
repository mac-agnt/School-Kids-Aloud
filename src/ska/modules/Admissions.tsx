/* Admissions: enquiry, waiting list, offer, registration, allocation,
   onboarding and first day, all on one application record. */
import { useEffect, useMemo, useState } from "react";
import { Btn, Card, Chip, Drawer, PageHead, SearchField } from "../../components/ui";
import { goTab, openRecord, takeIntent } from "../bridge";
import { can, toast, useSka } from "../store";
import { skaModule } from "../modules";
import {
  awaitingFollowUp, centreName, centrePlaces, child, fam, funnel, groupPlaces, matchReasons, primaryOf, regProgress, serviceLabel, waitlist,
} from "../derive";
import { createEnquiry, decideProposal, releaseOffer, reserveOffer, respondOffer, sendOffer, type EnquiryInput } from "../actions";
import { CENTRES, DEMO_DATE, addDays, daysBetween, fmtDate } from "../seed";
import {
  CentreSwitcher, Field, FilterBar, ModuleTabs, Pills, PlacesBar, RecordLink, StageChip, Table, inCentre, fmtShort, cls, type Col,
} from "../ui";
import { JOURNEY, OnboardingPanel, RegistrationPanel, journeyAt } from "../admissions/panels";
import { DAYS, ONBOARD_STEPS, type Application, type CentreId, type Day, type ServiceId } from "../types";
import "../admissions/admissions.css";

export default function Admissions({ tab }: { tab: string }) {
  const s = useSka();
  const mod = skaModule("Admissions")!;
  const [newOpen, setNewOpen] = useState(false);
  useEffect(() => {
    if (takeIntent<boolean>("admissions:new")) setNewOpen(true);
  }, []);
  const f = funnel(s);
  const meta = f.open + " open enquiries · " + f.waitlist + " on waiting lists · " + s.registrations.filter((r) => r.status !== "approved").length + " registrations outstanding";
  return (
    <div className="sk-page">
      <PageHead title="Admissions" sub={meta} actions={<Btn variant="solid" onClick={() => setNewOpen(true)}>New enquiry</Btn>} />
      <div className="sk-row is-between">
        <ModuleTabs tabs={mod.tabs} value={tab} onPick={(t) => goTab("Admissions", t)} />
        {tab !== "overview" && <CentreSwitcher />}
      </div>
      {tab === "overview" && <Overview />}
      {tab === "enquiries" && <Enquiries />}
      {tab === "waitlists" && <Waitlists />}
      {tab === "offers" && <Offers />}
      {tab === "registration" && <Registrations />}
      {tab === "onboarding" && <Onboarding />}
      <NewEnquiry open={newOpen} onClose={() => setNewOpen(false)} />
    </div>
  );
}

/* ── overview ──────────────────────────────────────────────────────────── */
function Overview() {
  const s = useSka();
  const f = funnel(s);
  const total = groupPlaces(s);
  const follow = awaitingFollowUp(s);
  const expiring = s.offers.filter((o) => o.status === "sent" && daysBetween(DEMO_DATE, o.expires) <= 3);
  const regs = s.registrations.filter((r) => r.status !== "approved");
  const stuck = regs.filter((r) => regProgress(s, r).pct < 50);
  const pre = centrePlaces(s, "luttrellstown", "preschool");
  const steps = [
    { n: f.newCount + s.applications.filter((a) => a.stage === "contacted").length, l: "Enquiries to work", t: "enquiries" },
    { n: f.waitlist, l: "On waiting lists", t: "waitlists" },
    { n: s.offers.filter((o) => o.status === "reserved" || o.status === "sent").length, l: "Offers out", t: "offers" },
    { n: regs.length, l: "Registrations open", t: "registration" },
    { n: s.onboarding.filter((o) => o.steps.reviewed && !o.steps.allocated).length, l: "Awaiting allocation", t: "onboarding" },
    { n: s.onboarding.filter((o) => o.steps.allocated && !o.steps.firstday).length, l: "Onboarding", t: "onboarding" },
    { n: s.enrolments.filter((e) => e.status === "starting").length, l: "Starting in January", t: "onboarding" },
  ];
  const pending = s.proposals.filter((p) => p.status === "pending" && (p.kind === "offer" || p.kind === "merge" || p.kind === "comms"));
  return (
    <>
      <div className="ska-pathway" role="list" aria-label="Admissions journey">
        {steps.map((x, i) => (
          <button key={i} type="button" role="listitem" onClick={() => goTab("Admissions", x.t)}>
            <b>{x.n}</b>
            <span>{x.l}</span>
            <i>{JOURNEY[i]}</i>
          </button>
        ))}
      </div>

      <div className="sk-grid is-main" style={{ marginTop: 16 }}>
        <Card title="Places for January 2027" meta="Afterschool. Confirmed places are enrolled children; reserved places are held by an offer.">
          <div className="ska-cap">
            <div className="ska-cap-row is-head"><span>Centre</span><span className="sk-num">Capacity</span><span className="sk-num">Confirmed</span><span className="sk-num">Reserved</span><span className="sk-num">Available</span><span /></div>
            {CENTRES.map((c) => {
              const p = centrePlaces(s, c.id);
              return (
                <div key={c.id} className="ska-cap-row">
                  <span className="ska-cap-name"><span className="sk-centre-dot" style={{ background: c.colour }} />{c.name}</span>
                  <span className="sk-num">{p.capacity}</span>
                  <span className="sk-num">{p.confirmed}</span>
                  <span className="sk-num">{p.reserved}</span>
                  <span className="sk-num">{p.available}</span>
                  <PlacesBar capacity={p.capacity} confirmed={p.confirmed} reserved={p.reserved} />
                </div>
              );
            })}
            <div className="ska-cap-row is-total">
              <span className="ska-cap-name">All five centres</span>
              <span className="sk-num">{total.capacity}</span>
              <span className="sk-num">{total.confirmed}</span>
              <span className="sk-num">{total.reserved}</span>
              <span className="sk-num">{total.available}</span>
              <PlacesBar capacity={total.capacity} confirmed={total.confirmed} reserved={total.reserved} />
            </div>
          </div>
          <div className="ska-cap-legend">
            <span><i />Confirmed</span><span><i className="is-res" />Reserved by an offer</span><span><i className="is-free" />Available</span>
          </div>
          <p className="sk-muted" style={{ marginTop: 10 }}>
            Preschool at Luttrellstown is counted separately: {pre.confirmed} of {pre.capacity} confirmed, {pre.reserved} reserved, {pre.available} available.
          </p>
        </Card>

        <Card title="Needs attention" meta="Oldest first">
          <div className="sk-list">
            {pending.map((p) => (
              <div key={p.id} className="sk-item">
                <div className="sk-item-main">
                  <div className="sk-item-title">{p.title}</div>
                  <div className="sk-item-sub">Suggested by {s.agents.find((a) => a.id === p.agentId)?.name || "an agent"}. {p.detail}</div>
                </div>
                {p.kind === "offer" && p.ref ? (
                  <Btn size="sm" variant="primary" onClick={() => openRecord(p.ref!)}>Review</Btn>
                ) : p.kind === "merge" ? (
                  <Btn size="sm" onClick={() => goTab("Records", "linked")}>Review</Btn>
                ) : (
                  <Btn size="sm" onClick={() => { decideProposal(p.id, true); toast("Approved: " + p.title); }}>Approve</Btn>
                )}
              </div>
            ))}
            <AttnRow n={follow.length} title="enquiries waiting two days or more for a call" go={() => goTab("Admissions", "enquiries")} />
            <AttnRow n={expiring.length} title="offers expire within three days" go={() => goTab("Admissions", "offers")} />
            <AttnRow n={stuck.length} title="registrations under half complete" go={() => goTab("Admissions", "registration")} />
          </div>
        </Card>
      </div>

      <Card title="Newest enquiries" meta="Each one opens the full record: as submitted, journey and timeline." style={{ marginTop: 14 }} pad={false}>
        <AppTable apps={s.applications.filter((a) => a.stage === "new").slice(0, 6)} />
      </Card>
    </>
  );
}
function AttnRow({ n, title, go }: { n: number; title: string; go: () => void }) {
  if (!n) return null;
  return (
    <div className="sk-item">
      <div className="sk-item-main"><div className="sk-item-title"><span className="sk-num">{n}</span> {title}</div></div>
      <Btn size="sm" variant="ghost" onClick={go}>Open</Btn>
    </div>
  );
}

/* ── shared application table ──────────────────────────────────────────── */
function Days({ days }: { days: Day[] }) {
  return <span className="ska-days-row">{DAYS.map((d) => <span key={d} className={days.includes(d) ? "is-on" : ""}>{d.slice(0, 2)}</span>)}</span>;
}
function AppTable({ apps, extra, max }: { apps: Application[]; extra?: Col<Application>[]; max?: number }) {
  const s = useSka();
  const cols: Col<Application>[] = [
    { key: "child", label: "Child", width: "1.4fr", sort: (a) => child(s, a.childId)?.first || "", render: (a) => <span><RecordLink id={a.childId} muted /><span className="sk-muted"> · {fam(s, a.familyId)?.name}</span></span> },
    { key: "centre", label: "Centre", width: "1fr", sort: (a) => a.centreId, render: (a) => centreName(a.centreId) },
    { key: "days", label: "Days", width: "150px", render: (a) => <Days days={a.days} /> },
    { key: "intake", label: "Intake", width: ".8fr", sort: (a) => a.start, render: (a) => a.intake.replace(" 20", " '") },
    { key: "src", label: "Source", width: ".9fr", sort: (a) => a.source, render: (a) => a.source },
    { key: "stage", label: "Stage", width: "110px", sort: (a) => a.stage, render: (a) => <StageChip stage={a.stage} /> },
    ...(extra || []),
    { key: "age", label: "Received", width: "84px", end: true, sort: (a) => a.created, render: (a) => <span className="sk-muted">{fmtShort(a.created)}</span> },
  ];
  return <Table cols={cols} rows={apps} rowKey={(a) => a.id} onRow={(a) => openRecord(a.id)} initialSort={{ key: "age", dir: -1 }} max={max} />;
}

/* ── enquiries ─────────────────────────────────────────────────────────── */
function Enquiries() {
  const s = useSka();
  const [stage, setStage] = useState<"open" | "new" | "contacted" | "waitlist" | "all">("open");
  const [q, setQ] = useState("");
  const [svc, setSvc] = useState<ServiceId | "any">("any");
  const rows = useMemo(() => {
    const t = q.trim().toLowerCase();
    return s.applications.filter((a) => {
      if (!inCentre(s.centre, a.centreId)) return false;
      if (stage === "open" && !["new", "contacted", "waitlist"].includes(a.stage)) return false;
      if (stage !== "open" && stage !== "all" && a.stage !== stage) return false;
      if (svc !== "any" && a.service !== svc) return false;
      if (!t) return true;
      const c = child(s, a.childId);
      const g = primaryOf(s, a.familyId);
      return [c?.first, c?.last, g?.first, g?.last, g?.email, a.id].some((x) => (x || "").toLowerCase().includes(t));
    });
  }, [s, stage, q, svc]);
  const follow = new Set(awaitingFollowUp(s).map((a) => a.id));
  return (
    <>
      <FilterBar>
        <SearchField value={q} onChange={setQ} placeholder="Search child, parent, email or ENQ number" />
        <Pills value={stage} onPick={setStage} items={[["open", "All open"], ["new", "New"], ["contacted", "Contacted"], ["waitlist", "Waiting list"], ["all", "Everything"]]} />
        <Pills value={svc} onPick={setSvc} items={[["any", "Any service"], ["afterschool", "Afterschool"], ["preschool", "Preschool"]]} />
      </FilterBar>
      <Card pad={false} title={rows.length + " " + (rows.length === 1 ? "enquiry" : "enquiries")} meta={follow.size + " waiting two days or more for a first call. Click any row for the full record."}>
        <AppTable apps={rows} max={25} extra={[{ key: "follow", label: "", width: "92px", render: (a) => (follow.has(a.id) ? <Chip tone="warn">Call due</Chip> : null) }]} />
      </Card>
    </>
  );
}

/* ── waiting lists ─────────────────────────────────────────────────────── */
function Waitlists() {
  const s = useSka();
  const [centre, setCentre] = useState<CentreId>(s.centre !== "all" ? (s.centre as CentreId) : "broombridge");
  const [svc, setSvc] = useState<"afterschool" | "preschool">("afterschool");
  const [intake, setIntake] = useState("January 2027");
  useEffect(() => { if (s.centre !== "all") setCentre(s.centre as CentreId); }, [s.centre]);
  const list = waitlist(s, centre, svc, intake);
  const p = centrePlaces(s, centre, svc, intake);
  const prop = s.proposals.find((x) => x.kind === "offer" && x.status === "pending" && list[0] && x.ref === list[0].app.id);
  const counts = CENTRES.map((c) => [c.id, waitlist(s, c.id).length] as const);
  const offerTop = (id: string) => {
    if (!can("admissions", s.role)) return toast("Your role can view the list but not make offers", "warn");
    const r = reserveOffer(id, { centreId: centre, expiresIn: 7 });
    if (!r.ok) return toast(r.why || "Could not reserve", "warn");
    toast("Place held for " + child(s, s.applications.find((a) => a.id === id)!.childId)?.first + ". " + centreName(centre) + " now has " + (p.available - 1) + " available.");
  };
  return (
    <>
      <FilterBar>
        <Pills value={centre} onPick={setCentre} items={CENTRES.map((c) => [c.id, c.name.replace(" Parish Centre", "").replace(" Specialist School", "").replace(" ETNS", "") + " (" + counts.find((x) => x[0] === c.id)![1] + ")"] as [CentreId, string])} />
        <Pills value={svc} onPick={setSvc} items={[["afterschool", "Afterschool"], ["preschool", "Preschool"]]} />
        <Pills value={intake} onPick={setIntake} items={[["January 2027", "January 2027"], ["September 2027", "September 2027"]]} />
      </FilterBar>
      <div className="sk-grid is-main">
        <Card title={centreName(centre) + ", " + serviceLabel(svc).toLowerCase() + ", " + intake} meta={list.length + " waiting · " + p.available + " of " + p.capacity + " places available · " + p.reserved + " reserved"}>
          {prop && list[0] && (
            <div className="ska-proposal" style={{ marginBottom: 12 }}>
              <div className="ska-proposal-main">
                <b>{prop.title}</b>
                <p>{prop.detail} The Capacity Agent ranks the list; a person approves the offer.</p>
              </div>
              <Btn variant="primary" size="sm" onClick={() => offerTop(list[0].app.id)}>Approve offer</Btn>
              <Btn size="sm" variant="ghost" onClick={() => { decideProposal(prop.id, false); toast("Suggestion dismissed", "info"); }}>Not now</Btn>
            </div>
          )}
          {list.length === 0 && <p className="sk-muted">Nobody is waiting for this centre, service and intake.</p>}
          {list.map(({ app: a, position }, i) => (
            <div key={a.id} className={cls("ska-match", i === 0 && "is-top")}>
              <span className="ska-pos">{position}</span>
              <div className="sk-item-main">
                <div className="sk-item-title"><RecordLink id={a.id}>{child(s, a.childId)?.first} {child(s, a.childId)?.last}</RecordLink> <span className="sk-muted">· {fam(s, a.familyId)?.name} family</span></div>
                <div className="sk-item-sub">{matchReasons(s, a).slice(0, 3).join(" · ")}</div>
              </div>
              {p.available > 0 && i < p.available ? (
                <Btn size="sm" variant={i === 0 ? "primary" : "secondary"} onClick={() => offerTop(a.id)}>Offer place</Btn>
              ) : (
                <Days days={a.days} />
              )}
            </div>
          ))}
        </Card>
        <Card title="How the list is ranked" meta="Rules you configure. They rank; staff decide.">
          <ol className="ska-reasons">
            <li>Siblings of enrolled children first</li>
            <li>Then the date the family joined the list</li>
            <li>Requested days must fit the free place</li>
            <li className="sk-muted">Off: children at the centre's own school first</li>
          </ol>
          <p className="sk-muted" style={{ marginTop: 12 }}>
            Offering a place holds it immediately, so it shows as reserved everywhere and cannot be offered twice. Families are told by email (simulated).
          </p>
        </Card>
      </div>
    </>
  );
}

/* ── offers ────────────────────────────────────────────────────────────── */
function Offers() {
  const s = useSka();
  const [st, setSt] = useState<"live" | "all">("live");
  const rows = s.offers.filter((o) => inCentre(s.centre, o.centreId) && (st === "all" || ["reserved", "sent", "accepted"].includes(o.status)) && (st === "all" || s.applications.find((a) => a.id === o.appId)?.stage !== "enrolled"));
  const allowed = can("admissions", s.role);
  const guard = (fn: () => void) => () => (allowed ? fn() : toast("Your role can view offers but not change them", "warn"));
  type O = (typeof rows)[number];
  const cols: Col<O>[] = [
    { key: "child", label: "Child", width: "1.4fr", sort: (o) => o.appId, render: (o) => { const a = s.applications.find((x) => x.id === o.appId)!; return <RecordLink id={a.id}>{child(s, a.childId)?.first} {child(s, a.childId)?.last}</RecordLink>; } },
    { key: "centre", label: "Centre", width: "1fr", sort: (o) => o.centreId, render: (o) => centreName(o.centreId) },
    { key: "days", label: "Days", width: "150px", render: (o) => <Days days={o.days} /> },
    { key: "status", label: "Status", width: "120px", sort: (o) => o.status, render: (o) => <Chip tone={o.status === "accepted" ? "ok" : o.status === "sent" ? "warn" : o.status === "reserved" ? "accent" : "neutral"}>{{ reserved: "Held, not sent", sent: "Awaiting reply", accepted: "Accepted", declined: "Declined", expired: "Expired", released: "Released" }[o.status]}</Chip> },
    { key: "exp", label: "Reply by", width: "110px", sort: (o) => o.expires, render: (o) => (o.status === "sent" ? <span className={daysBetween(DEMO_DATE, o.expires) <= 3 ? "ska-warn-text" : ""}>{fmtShort(o.expires)}</span> : <span className="sk-muted">{fmtShort(o.expires)}</span>) },
    { key: "act", label: "", width: "220px", end: true, render: (o) => (
      <span className="sk-row" onClick={(e) => e.stopPropagation()}>
        {o.status === "reserved" && <Btn size="sm" variant="primary" onClick={guard(() => { sendOffer(o.id); toast("Offer sent (simulated email)"); })}>Send</Btn>}
        {o.status === "sent" && <Btn size="sm" variant="primary" onClick={guard(() => { respondOffer(o.id, true); toast("Accepted. Registration opened, prefilled from the enquiry."); })}>Record accept</Btn>}
        {o.status === "sent" && <Btn size="sm" onClick={guard(() => { respondOffer(o.id, false); toast("Declined. Place released.", "info"); })}>Decline</Btn>}
        {(o.status === "reserved" || o.status === "sent") && <Btn size="sm" variant="ghost" onClick={guard(() => { releaseOffer(o.id); toast("Place released", "info"); })}>Release</Btn>}
        {o.status === "accepted" && <Btn size="sm" onClick={() => openRecord(o.appId, "registration")}>Registration</Btn>}
      </span>
    ) },
  ];
  return (
    <>
      <FilterBar>
        <Pills value={st} onPick={setSt} items={[["live", "Live offers"], ["all", "All offers"]]} />
      </FilterBar>
      <Card pad={false} title={rows.length + " offers"} meta="A held or sent offer counts as a reserved place until the family answers or it is released.">
        <Table cols={cols} rows={rows} rowKey={(o) => o.id} onRow={(o) => openRecord(o.appId)} initialSort={{ key: "exp", dir: 1 }} />
      </Card>
    </>
  );
}

/* ── registration ──────────────────────────────────────────────────────── */
function Registrations() {
  const s = useSka();
  const [st, setSt] = useState<"open" | "submitted" | "approved">("open");
  const [sel, setSel] = useState<string | null>(null);
  const rows = s.registrations.filter((r) => {
    const a = s.applications.find((x) => x.id === r.appId);
    if (!a || !inCentre(s.centre, a.centreId)) return false;
    if (st === "open") return r.status !== "approved";
    return r.status === st;
  });
  type R = (typeof rows)[number];
  const cols: Col<R>[] = [
    { key: "child", label: "Child", width: "1.4fr", sort: (r) => child(s, r.childId)?.first || "", render: (r) => <span><RecordLink id={r.childId} muted /><span className="sk-muted"> · {fam(s, r.familyId)?.name}</span></span> },
    { key: "centre", label: "Centre and start", width: "1.3fr", render: (r) => { const a = s.applications.find((x) => x.id === r.appId)!; return centreName(a.centreId) + ", " + fmtShort(a.start); } },
    { key: "pct", label: "Complete", width: "140px", sort: (r) => regProgress(s, r).pct, render: (r) => { const p = regProgress(s, r); return <span className="ska-pct"><span className="ska-pct-bar"><span style={{ transform: `scaleX(${p.pct / 100})` }} /></span><span className="sk-num">{p.pct}%</span></span>; } },
    { key: "reused", label: "Reused", width: "80px", num: true, render: (r) => regProgress(s, r).reused },
    { key: "missing", label: "Missing", width: "1.2fr", render: (r) => { const m = regProgress(s, r).missing; return m.length ? <span className="sk-muted">{m.slice(0, 2).join(", ")}{m.length > 2 ? " +" + (m.length - 2) : ""}</span> : <Chip tone="ok">Complete</Chip>; } },
    { key: "status", label: "Status", width: "110px", sort: (r) => r.status, render: (r) => <Chip tone={r.status === "approved" ? "ok" : r.status === "submitted" ? "accent" : "neutral"}>{{ draft: "Draft", sent: "Sent", in_progress: "In progress", submitted: "Submitted", approved: "Approved" }[r.status]}</Chip> },
  ];
  const reg = sel ? s.registrations.find((r) => r.id === sel) : null;
  return (
    <>
      <FilterBar>
        <Pills value={st} onPick={setSt} items={[["open", "Outstanding"], ["submitted", "Submitted"], ["approved", "Approved"]]} />
      </FilterBar>
      <Card pad={false} title={rows.length + " registrations"} meta="Every registration opens prefilled from the enquiry. Families only add what is new.">
        <Table cols={cols} rows={rows} rowKey={(r) => r.id} onRow={(r) => setSel(r.id)} initialSort={{ key: "pct", dir: -1 }} />
      </Card>
      <Drawer open={!!reg} onClose={() => setSel(null)} width={680}
        title={reg ? "Registration: " + child(s, reg.childId)?.first + " " + child(s, reg.childId)?.last : ""}
        sub={reg ? fam(s, reg.familyId)?.name + " family · " + reg.appId : ""}
        actions={reg ? <Btn size="sm" variant="ghost" onClick={() => { const id = reg.appId; setSel(null); openRecord(id); }}>Full record</Btn> : undefined}>
        {reg && <div className="ska-drawer"><RegistrationPanel regId={reg.id} /></div>}
      </Drawer>
    </>
  );
}

/* ── onboarding ────────────────────────────────────────────────────────── */
function Onboarding() {
  const s = useSka();
  const [sel, setSel] = useState<string | null>(null);
  const rows = s.onboarding.filter((o) => {
    const a = s.applications.find((x) => x.id === o.appId);
    return a && a.stage === "enrolled" && inCentre(s.centre, o.centreId) && !o.steps.firstday;
  });
  const pending = s.onboarding.filter((o) => { const a = s.applications.find((x) => x.id === o.appId); return a && a.stage !== "enrolled" && inCentre(s.centre, o.centreId); });
  const cur = sel || rows[0]?.appId || null;
  return (
    <div className="sk-grid is-main">
      <Card pad={false} title={rows.length + " children starting"} meta={pending.length + " more will join this list when their registration is approved"}>
        <div className="sk-list" style={{ padding: "0 20px" }}>
          {rows.length === 0 && <p className="sk-muted" style={{ padding: "18px 0" }}>Nobody is mid-onboarding at this centre.</p>}
          {rows.map((o) => {
            const c = child(s, o.childId);
            const n = ONBOARD_STEPS.filter(([k]) => o.steps[k]).length;
            return (
              <button key={o.appId} type="button" className={cls("ska-onb-pick", cur === o.appId && "is-on")} onClick={() => setSel(o.appId)}>
                <span className="sk-item-main">
                  <span className="sk-item-title">{c?.first} {c?.last}</span>
                  <span className="sk-item-sub">{centreName(o.centreId)} · starts {fmtDate(o.start, true)} · in {daysBetween(DEMO_DATE, o.start)} days</span>
                </span>
                <span className="ska-pct"><span className="ska-pct-bar"><span style={{ transform: `scaleX(${n / ONBOARD_STEPS.length})` }} /></span><span className="sk-num">{n}/{ONBOARD_STEPS.length}</span></span>
              </button>
            );
          })}
        </div>
      </Card>
      <Card title={cur ? "Onboarding: " + child(s, s.onboarding.find((o) => o.appId === cur)!.childId)?.first : "Onboarding"} actions={cur ? <Btn size="sm" variant="ghost" onClick={() => openRecord(cur)}>Full record</Btn> : undefined}>
        {cur ? <OnboardingPanel appId={cur} /> : <p className="sk-muted">Pick a child.</p>}
      </Card>
    </div>
  );
}

/* ── new enquiry (the one place details are typed) ─────────────────────── */
const EMPTY: EnquiryInput = {
  parentFirst: "", parentLast: "", email: "", phone: "", childFirst: "", childLast: "", dob: "", school: "", cls: "", centreId: "pelletstown",
  service: "afterschool", days: ["Mon", "Tue", "Wed", "Thu"], start: "2027-01-11", source: "Website form", sibling: false, notes: "", marketing: true,
};
const EXAMPLE: EnquiryInput = {
  parentFirst: "Clodagh", parentLast: "Ní Fhaoláin", email: "clodagh.nifhaolain@example.ie", phone: "087 509 3318", childFirst: "Tadhg", childLast: "Ó Faoláin",
  dob: "2019-05-14", school: "Broombridge ETNS", cls: "1st class", centreId: "broombridge", service: "afterschool", days: ["Mon", "Tue", "Wed", "Thu"], start: "2027-01-11",
  source: "Website form", sibling: false, notes: "Starting a new job in January. Mon to Thu would be ideal, Friday is flexible.", marketing: true,
};
function NewEnquiry({ open, onClose }: { open: boolean; onClose: () => void }) {
  const s = useSka();
  const [v, setV] = useState<EnquiryInput>(EMPTY);
  const [tried, setTried] = useState(false);
  const set = <K extends keyof EnquiryInput>(k: K, x: EnquiryInput[K]) => setV((p) => ({ ...p, [k]: x }));
  const dup = useMemo(() => {
    const e = v.email.trim().toLowerCase(), ph = v.phone.replace(/\s/g, "");
    if (!e && !ph) return null;
    return s.guardians.find((g) => (e && g.email.toLowerCase() === e) || (ph.length > 6 && g.phone.replace(/\s/g, "") === ph)) || null;
  }, [s.guardians, v.email, v.phone]);
  const missing = (["parentFirst", "parentLast", "email", "childFirst", "dob", "school"] as const).filter((k) => !String(v[k]).trim());
  const p = centrePlaces(s, v.centreId, v.service === "preschool" ? "preschool" : "afterschool", v.start >= "2027-08-01" ? "September 2027" : "January 2027");
  const submit = () => {
    setTried(true);
    if (missing.length || !v.days.length) return;
    const id = createEnquiry(v);
    toast("Enquiry " + id + " created. Acknowledgement drafted, follow-up task added" + (dup ? ", possible duplicate flagged for review" : "") + ".");
    setV(EMPTY);
    setTried(false);
    onClose();
    openRecord(id);
  };
  const err = (k: (typeof missing)[number]) => (tried && missing.includes(k) ? "Required" : undefined);
  return (
    <Drawer open={open} onClose={onClose} width={620} title="New enquiry" sub="Typed once. The offer, registration and onboarding reuse every answer."
      actions={<Btn size="sm" variant="ghost" onClick={() => setV(EXAMPLE)}>Fill example</Btn>}>
      <div className="sk-form">
        <Field label="Parent first name" error={err("parentFirst")}><input value={v.parentFirst} onChange={(e) => set("parentFirst", e.target.value)} /></Field>
        <Field label="Parent last name" error={err("parentLast")}><input value={v.parentLast} onChange={(e) => set("parentLast", e.target.value)} /></Field>
        <Field label="Email" error={err("email")}><input type="email" value={v.email} onChange={(e) => set("email", e.target.value)} /></Field>
        <Field label="Mobile"><input value={v.phone} onChange={(e) => set("phone", e.target.value)} /></Field>
        {dup && (
          <div className="sk-note is-warn is-wide ska-dupnote">
            <b>Matches the {fam(s, dup.familyId)?.name} family</b> ({dup.first} {dup.last}). The enquiry will be created and flagged for a person to review. Nothing is merged automatically.
          </div>
        )}
        <Field label="Child first name" error={err("childFirst")}><input value={v.childFirst} onChange={(e) => set("childFirst", e.target.value)} /></Field>
        <Field label="Child last name"><input value={v.childLast} onChange={(e) => set("childLast", e.target.value)} placeholder="If different from the parent" /></Field>
        <Field label="Date of birth" error={err("dob")}><input type="date" value={v.dob} onChange={(e) => set("dob", e.target.value)} /></Field>
        <Field label="School" error={err("school")}><input value={v.school} onChange={(e) => set("school", e.target.value)} list="ska-schools" /></Field>
        <datalist id="ska-schools">
          {["Broombridge ETNS", "Pelletstown ETNS", "Castleknock NS", "St Brigid's NS", "Castleknock ETNS", "St Patrick's NS", "Phoenix Park Specialist School"].map((x) => <option key={x} value={x} />)}
        </datalist>
        <Field label="Class"><input value={v.cls} onChange={(e) => set("cls", e.target.value)} placeholder="1st class" /></Field>
        <Field label="Service">
          <select value={v.service} onChange={(e) => set("service", e.target.value as ServiceId)}>
            <option value="afterschool">Afterschool</option><option value="hourclub">Hour Club</option><option value="preschool">Preschool (ECCE)</option>
          </select>
        </Field>
        <Field label="Centre" hint={p.available + " of " + p.capacity + " places available for that intake"}>
          <select value={v.centreId} onChange={(e) => set("centreId", e.target.value as CentreId)}>
            {CENTRES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </Field>
        <Field label="Start date"><input type="date" value={v.start} min={addDays(DEMO_DATE, 1)} onChange={(e) => set("start", e.target.value)} /></Field>
        <Field label="Days needed" error={tried && !v.days.length ? "Pick at least one day" : undefined}>
          <div className="sk-days">
            {DAYS.map((d) => (
              <button key={d} type="button" className={v.days.includes(d) ? "is-on" : ""} aria-pressed={v.days.includes(d)}
                onClick={() => set("days", v.days.includes(d) ? v.days.filter((x) => x !== d) : DAYS.filter((x) => x === d || v.days.includes(x)))}>{d}</button>
            ))}
          </div>
        </Field>
        <Field label="How did they get in touch">
          <select value={v.source} onChange={(e) => set("source", e.target.value as EnquiryInput["source"])}>
            {["Website form", "Email", "Phone", "Campaign", "Jotform", "Manual"].map((x) => <option key={x} value={x}>{x}</option>)}
          </select>
        </Field>
        <Field label="Sibling already enrolled">
          <select value={v.sibling ? "yes" : "no"} onChange={(e) => set("sibling", e.target.value === "yes")}><option value="no">No</option><option value="yes">Yes</option></select>
        </Field>
        <div className="is-wide">
          <Field label="Notes from the family"><textarea value={v.notes} onChange={(e) => set("notes", e.target.value)} /></Field>
        </div>
        <label className="is-wide sk-row sk-muted">
          <input type="checkbox" checked={v.marketing} onChange={(e) => set("marketing", e.target.checked)} /> Family agreed to hear about camps and new places
        </label>
      </div>
      <div className="sk-row" style={{ marginTop: 18 }}>
        <Btn variant="primary" onClick={submit}>Create enquiry</Btn>
        <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
        <span className="sk-muted">Nothing is sent to the family from the demo.</span>
      </div>
    </Drawer>
  );
}
