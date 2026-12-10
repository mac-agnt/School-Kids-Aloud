/* Parent portal: a proposed extension, shown in a phone frame. Signed in as
   Aoife Brennan. Everything reads and writes the same records staff use, so a
   camp booked here appears in Childcare › Camps, Finance and the family record.
   Status lines only repeat what staff have recorded; nothing is inferred. */
import { useMemo, useState } from "react";
import "../portal/portal.css";
import { CAMPS, COLLECTION_GROUPS, DEMO_DATE, centreById, daysBetween, fmtDate } from "../seed";
import { ROLE_USER, useSka } from "../store";
import { balanceOf, eur, guardiansOf, kidsOf, primaryOf } from "../derive";
import { ackPolicy } from "../actions";
import { addCollector, bookCamp, campLeft, confirmMedical, notifyAbsence, requestStatement, sendParentMessage } from "../portal/actions";
import { CENTRE_SHORT, cls } from "../ui";
import type { CentreId, Child } from "../types";

type Tab = "home" | "camps" | "messages" | "account";

const ICON: Record<Tab, string> = {
  home: "M4 11.5 12 5l8 6.5V20h-5.5v-5h-5v5H4z",
  camps: "M3.5 19.5 12 5l8.5 14.5z M9.5 19.5 12 15l2.5 4.5",
  messages: "M4.5 6h15v10h-9l-4 3.5V16h-2z",
  account: "M4 7.5h16v10a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z M4 10.5h16",
};

export default function Portal() {
  const s = useSka();
  const familyId = ROLE_USER.parent.familyId || "";
  const fam = s.families.find((f) => f.id === familyId);
  const [tab, setTab] = useState<Tab>("home");
  if (!fam) return <div className="pt"><p className="pt-pad">This family record is not available.</p></div>;
  const g = primaryOf(s, familyId);
  return (
    <div className="pt">
      <header className="pt-top">
        <img src="/brand/ska-logo-reversed.webp" alt="School Kids Aloud" width={70} height={28} />
        <span className="pt-prop">Proposed extension</span>
      </header>
      <main className="pt-body" key={tab}>
        {tab === "home" && <Home familyId={familyId} first={g?.first || ""} go={setTab} />}
        {tab === "camps" && <Camps familyId={familyId} />}
        {tab === "messages" && <Messages familyId={familyId} />}
        {tab === "account" && <Account familyId={familyId} />}
      </main>
      <nav className="pt-nav" aria-label="Portal">
        {(["home", "camps", "messages", "account"] as Tab[]).map((t) => (
          <button key={t} type="button" className={cls(tab === t && "is-on")} aria-current={tab === t ? "page" : undefined} onClick={() => setTab(t)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d={ICON[t]} /></svg>
            <span>{t === "home" ? "Today" : t === "camps" ? "Camps" : t === "messages" ? "Messages" : "Account"}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

/* ── today ─────────────────────────────────────────────────────────────── */
function statusLine(s: ReturnType<typeof useSka>, c: Child) {
  const enr = s.enrolments.find((e) => e.childId === c.id && (e.status === "active" || e.status === "starting"));
  if (!enr) return { text: "No booked sessions", tone: "muted" as const };
  if (!enr.days.includes("Tue")) return { text: "No session today. Next: " + enr.days[0], tone: "muted" as const };
  const a = s.attendance.find((x) => x.childId === c.id && x.date === DEMO_DATE);
  const staff = (id?: string) => { const e = s.employees.find((x) => x.id === id); return e ? e.first : "staff"; };
  if (a?.state === "absent") return { text: "Marked absent by staff. " + (a.reason || ""), tone: "muted" as const };
  if (a?.state === "out") return { text: `Collected at ${a.outAt}${a.collector ? " by " + a.collector : ""}. Recorded by ${staff(a.by)}.`, tone: "ok" as const };
  if (a?.state === "in") return { text: `Checked in at ${a.inAt}. Recorded by ${staff(a.by)}.`, tone: "ok" as const };
  const grp = COLLECTION_GROUPS.find((x) => x.childIds.includes(c.id));
  const ev = s.collections.find((x) => x.childId === c.id && x.date === DEMO_DATE);
  if (ev?.state === "handed_over" || ev?.state === "collected") return { text: `Collected from school at ${ev.at}. Recorded by ${staff(ev.by)}.`, tone: "ok" as const };
  if (grp) return { text: `School collection at ${grp.time} from ${grp.school}. Staff record the handover when it happens.`, tone: "wait" as const };
  return { text: "Expected this afternoon. Staff record arrival when it happens.", tone: "wait" as const };
}

function Home({ familyId, first, go }: { familyId: string; first: string; go: (t: Tab) => void }) {
  const s = useSka();
  const kids = kidsOf(s, familyId).filter((c) => c.status === "enrolled" || c.status === "starting");
  const enrolled = s.enrolments.filter((e) => e.familyId === familyId && (e.status === "active" || e.status === "starting"));
  const pols = s.policies.filter((p) => p.audience !== "staff" && p.service !== "camp" && (p.service === "all" || enrolled.some((e) => e.service === p.service)));
  const due = pols.filter((p) => !s.acks.some((a) => a.policyId === p.id && a.who === familyId && a.version >= p.version));
  const [read, setRead] = useState<string | null>(null);
  const [off, setOff] = useState<string | null>(null);
  const bal = balanceOf(s, familyId);
  return (
    <div className="pt-pad">
      <h1 className="pt-h1">Hi {first}</h1>
      <p className="pt-sub">Tuesday 15 December</p>

      {due.length > 0 && (
        <section className="pt-card is-ask">
          <b>{due.length === 1 ? "One policy to read" : due.length + " policies to read"}</b>
          {due.map((p) => (
            <div key={p.id} className="pt-pol">
              <div>
                <span>{p.title}, version {p.version}</span>
                {read === p.id && <p className="pt-small">What changed: {p.history[0]?.note}. Updated {fmtDate(p.updated)}.</p>}
              </div>
              <div className="pt-row">
                <button type="button" className="pt-btn is-ghost" onClick={() => setRead(read === p.id ? null : p.id)}>{read === p.id ? "Hide" : "Read"}</button>
                <button type="button" className="pt-btn" onClick={() => ackPolicy(familyId, p.id)}>I have read it</button>
              </div>
            </div>
          ))}
        </section>
      )}

      {kids.map((c) => {
        const st = statusLine(s, c);
        const enr = enrolled.find((e) => e.childId === c.id);
        return (
          <section key={c.id} className="pt-card">
            <div className="pt-kid">
              <span className="pt-av" style={{ background: centreById(c.centreId)?.colour }}>{c.first[0]}</span>
              <div>
                <b>{c.first}</b>
                <span>{enr ? (enr.service === "preschool" ? "Preschool" : "Afterschool") + ", " + CENTRE_SHORT[enr.centreId] + ", " + enr.days.join(" ") : ""}</span>
              </div>
            </div>
            <p className={"pt-status is-" + st.tone}>{st.text}</p>
            {enr?.days.includes("Tue") && !s.attendance.some((a) => a.childId === c.id && a.date === DEMO_DATE && (a.state === "absent" || a.state === "out")) && (
              off === c.id ? (
                <div className="pt-row is-wrap">
                  {["Sick", "Appointment", "Collected early by family"].map((r) => (
                    <button key={r} type="button" className="pt-btn is-ghost" onClick={() => { notifyAbsence(familyId, c.id, r); setOff(null); }}>{r}</button>
                  ))}
                </div>
              ) : (
                <button type="button" className="pt-link" onClick={() => setOff(c.id)}>Let the centre know {c.first} is off today</button>
              )
            )}
          </section>
        );
      })}

      <Collectors familyId={familyId} kids={kids} />

      <section className="pt-card is-split">
        <button type="button" className="pt-tile" onClick={() => go("camps")}>
          <b>Summer Camp 2027</b>
          <span>Eight weeks at Castleknock and Luttrellstown. Book now.</span>
        </button>
        <button type="button" className="pt-tile" onClick={() => go("account")}>
          <b>{bal > 0.5 ? eur(bal) + " due" : "All paid"}</b>
          <span>Your account</span>
        </button>
      </section>
    </div>
  );
}

function Collectors({ familyId, kids }: { familyId: string; kids: Child[] }) {
  const s = useSka();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [rel, setRel] = useState("Grandparent");
  const [phone, setPhone] = useState("");
  const list = useMemo(() => {
    const m = new Map<string, { name: string; relation: string; verified: boolean }>();
    kids.forEach((k) => k.collectors.forEach((c) => { if (!m.has(c.name)) m.set(c.name, c); }));
    return [...m.values()];
  }, [kids]);
  const guardians = guardiansOf(s, familyId).map((g) => g.first + " " + g.last);
  const ok = name.trim().length > 2 && phone.replace(/\D/g, "").length >= 7;
  return (
    <section className="pt-card">
      <div className="pt-row is-between"><b>Who can collect</b><button type="button" className="pt-link" onClick={() => setOpen((o) => !o)}>{open ? "Cancel" : "Add someone"}</button></div>
      <ul className="pt-list">
        {list.map((c) => (
          <li key={c.name}>
            <span>{c.name}<small>{c.relation}{guardians.includes(c.name) ? ", parent" : ""}</small></span>
            <span className={"pt-chip" + (c.verified ? " is-ok" : " is-wait")}>{c.verified ? "Verified" : "Staff to verify"}</span>
          </li>
        ))}
      </ul>
      {open && (
        <form className="pt-form" onSubmit={(e) => { e.preventDefault(); if (!ok) return; addCollector(kids.map((k) => k.id), name.trim(), rel, phone.trim()); setOpen(false); setName(""); setPhone(""); }}>
          <label>Full name<input value={name} onChange={(e) => setName(e.target.value)} placeholder="As on their photo ID" /></label>
          <label>Relationship
            <select value={rel} onChange={(e) => setRel(e.target.value)}>
              {["Grandparent", "Aunt", "Uncle", "Childminder", "Neighbour", "Family friend"].map((r) => <option key={r}>{r}</option>)}
            </select>
          </label>
          <label>Mobile<input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" placeholder="08x xxx xxxx" /></label>
          <p className="pt-small">They cannot collect until staff check their ID and your collection password, as the Collection Policy v4 sets out.</p>
          <button type="submit" className="pt-btn is-full" disabled={!ok}>Add for {kids.map((k) => k.first).join(" and ")}</button>
        </form>
      )}
    </section>
  );
}

/* ── camps: Story 5 ────────────────────────────────────────────────────── */
function Camps({ familyId }: { familyId: string }) {
  const s = useSka();
  const kids = kidsOf(s, familyId).filter((c) => c.status === "enrolled" || c.status === "starting");
  const school = kids.filter((c) => c.cls !== "Preschool");
  const [childId, setChildId] = useState(school[0]?.id || "");
  const kid = kids.find((c) => c.id === childId);
  const [centre, setCentre] = useState<CentreId>(kid?.centreId === "luttrellstown" ? "luttrellstown" : "castleknock");
  const [weeks, setWeeks] = useState<string[]>([]);
  const prevShirt = s.campBookings.find((b) => b.childId === childId && b.details["T-shirt"])?.details["T-shirt"] || "";
  const [shirt, setShirt] = useState(prevShirt || "Age 7-8");
  const [done, setDone] = useState<{ confirmed: number; waiting: number } | null>(null);
  const summer = CAMPS.filter((c) => c.season === "Summer" && c.centreId === centre);
  const mine = s.campBookings.filter((b) => b.familyId === familyId);
  const medicalOld = kid ? daysBetween(kid.medicalConfirmed, DEMO_DATE) > 365 : false;
  const price = summer[0]?.price || 0;
  const toggle = (id: string) => setWeeks((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id]));

  if (done) {
    return (
      <div className="pt-pad">
        <h1 className="pt-h1">Booked</h1>
        <section className="pt-card is-done">
          <b>{kid?.first} is booked for {done.confirmed} week{done.confirmed === 1 ? "" : "s"}{done.waiting ? `, ${done.waiting} on the waiting list` : ""}.</b>
          <p className="pt-small">A confirmation is in your messages (simulated). The camp team already has {kid?.first}'s details, contacts and collectors, so there is nothing else to fill in.</p>
          <button type="button" className="pt-btn is-full" onClick={() => { setDone(null); setWeeks([]); }}>Book more weeks</button>
        </section>
        <Bookings list={mine} />
      </div>
    );
  }

  return (
    <div className="pt-pad">
      <h1 className="pt-h1">Summer Camp 2027</h1>
      <p className="pt-sub">28 June to 20 August. Pick the weeks; we already have everything else.</p>

      <section className="pt-card">
        <b>Who is coming</b>
        <div className="pt-row is-wrap" style={{ marginTop: 8 }}>
          {kids.map((c) => {
            const can = c.cls !== "Preschool";
            return (
              <button key={c.id} type="button" disabled={!can} className={cls("pt-pick", childId === c.id && "is-on")} onClick={() => { setChildId(c.id); setWeeks([]); }}>
                {c.first}{!can && <small>Camps are for school-age children</small>}
              </button>
            );
          })}
        </div>
        <div className="pt-row is-wrap" style={{ marginTop: 10 }}>
          {(["castleknock", "luttrellstown"] as CentreId[]).map((c) => (
            <button key={c} type="button" className={cls("pt-pick", centre === c && "is-on")} onClick={() => { setCentre(c); setWeeks([]); }}>{CENTRE_SHORT[c]}</button>
          ))}
        </div>
      </section>

      <section className="pt-card">
        <b>Weeks</b>
        <ul className="pt-weeks">
          {summer.map((c, i) => {
            const left = campLeft(c.id);
            const booked = mine.some((b) => b.campId === c.id && b.childId === childId);
            const on = weeks.includes(c.id);
            return (
              <li key={c.id}>
                <button type="button" disabled={booked} className={cls("pt-week", on && "is-on", booked && "is-booked")} aria-pressed={on} onClick={() => toggle(c.id)}>
                  <span className="pt-week-n">{i + 1}</span>
                  <span className="pt-week-main"><b>{c.theme}</b><small>{fmtDate(c.from)} to {fmtDate(c.to)}</small></span>
                  <span className={"pt-week-left" + (left <= 5 ? " is-low" : "")}>{booked ? "Booked" : left ? left + " left" : "Waiting list"}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      {weeks.length > 0 && kid && (
        <section className="pt-card">
          <b>Check {kid.first}'s details</b>
          <ul className="pt-list is-tight">
            <li><span>Contacts and collectors</span><span className="pt-chip is-ok">On file</span></li>
            <li><span>Emergency contact</span><span className="pt-chip is-ok">On file</span></li>
            <li><span>Health details<small>Last confirmed {fmtDate(kid.medicalConfirmed)}</small></span><span className={"pt-chip" + (medicalOld ? " is-wait" : " is-ok")}>{medicalOld ? "Please confirm" : "Current"}</span></li>
          </ul>
          {medicalOld && (
            <div className="pt-med">
              <p className="pt-small">We have: {kid.medical || "No medical conditions"}{kid.dietary ? ". Diet: " + kid.dietary : ""}. Only centre staff can see this.</p>
              <div className="pt-row">
                <button type="button" className="pt-btn" onClick={() => confirmMedical(kid.id)}>Still correct</button>
                <button type="button" className="pt-btn is-ghost" onClick={() => sendParentMessage(familyId, `Health details for ${kid.first} have changed`, "Please call me to update the health details before camp.")}>Something changed</button>
              </div>
            </div>
          )}
          <label className="pt-field">T-shirt size{prevShirt && <small> (from the Halloween booking)</small>}
            <select value={shirt} onChange={(e) => setShirt(e.target.value)}>
              {["Age 5-6", "Age 7-8", "Age 9-11", "Age 12-13"].map((x) => <option key={x}>{x}</option>)}
            </select>
          </label>
        </section>
      )}

      {weeks.length > 0 && kid && (
        <section className="pt-card is-sum">
          <div className="pt-row is-between"><span>{weeks.length} week{weeks.length === 1 ? "" : "s"} at {eur(price)}</span><b>{eur(weeks.length * price)}</b></div>
          <p className="pt-small">Demo rate. Any sibling or multi-week pricing is confirmed by the office. Added to your account and taken with your usual payment, so there is nothing to pay now.</p>
          <button type="button" className="pt-btn is-full" disabled={medicalOld} onClick={() => setDone(bookCamp(familyId, kid.id, weeks, shirt))}>
            {medicalOld ? "Confirm health details first" : `Book ${weeks.length} week${weeks.length === 1 ? "" : "s"}`}
          </button>
        </section>
      )}

      <Bookings list={mine} />
    </div>
  );
}

function Bookings({ list }: { list: ReturnType<typeof useSka>["campBookings"] }) {
  const s = useSka();
  if (!list.length) return null;
  return (
    <section className="pt-card">
      <b>Your camp bookings</b>
      <ul className="pt-list">
        {list.slice().sort((a, b) => b.campId.localeCompare(a.campId)).map((b) => {
          const camp = CAMPS.find((c) => c.id === b.campId);
          const kid = s.children.find((c) => c.id === b.childId);
          return (
            <li key={b.id}>
              <span>{camp?.title}<small>{kid?.first}, {camp ? CENTRE_SHORT[camp.centreId] + ", " + fmtDate(camp.from) : ""}</small></span>
              <span className={"pt-chip" + (b.status === "confirmed" ? " is-ok" : " is-wait")}>{b.status === "confirmed" ? "Confirmed" : b.status === "waitlist" ? "Waiting list" : "Pending"}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* ── messages ──────────────────────────────────────────────────────────── */
function Messages({ familyId }: { familyId: string }) {
  const s = useSka();
  const list = s.comms.filter((c) => c.familyId === familyId && c.status !== "draft").sort((a, b) => b.at.localeCompare(a.at)).slice(0, 12);
  const [text, setText] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div className="pt-pad">
      <h1 className="pt-h1">Messages</h1>
      <form className="pt-card pt-compose" onSubmit={(e) => { e.preventDefault(); if (!text.trim()) return; sendParentMessage(familyId, text.trim().slice(0, 60), text.trim()); setText(""); }}>
        <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Write to the centre" rows={2} />
        <button type="submit" className="pt-btn" disabled={!text.trim()}>Send</button>
      </form>
      <ul className="pt-msgs">
        {list.map((m) => (
          <li key={m.id} className={m.direction === "in" ? "is-me" : ""}>
            <button type="button" onClick={() => setOpen(open === m.id ? null : m.id)}>
              <span className="pt-msg-top"><b>{m.direction === "in" ? "You" : "School Kids Aloud"}</b><small>{fmtDate(m.at.slice(0, 10))}</small></span>
              <span className="pt-msg-sub">{m.subject}</span>
              {open === m.id && <span className="pt-msg-body">{m.body}</span>}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ── account ───────────────────────────────────────────────────────────── */
function Account({ familyId }: { familyId: string }) {
  const s = useSka();
  const bal = balanceOf(s, familyId);
  const lines = s.fees.filter((f) => f.familyId === familyId).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 10);
  const funding = s.funding.filter((f) => f.familyId === familyId);
  return (
    <div className="pt-pad">
      <h1 className="pt-h1">Account</h1>
      <section className="pt-card is-bal">
        <span className="pt-small">Balance</span>
        <b className="pt-big">{bal > 0.5 ? eur(bal) : "€0"}</b>
        <p className="pt-small">{bal > 0.5 ? "Taken with your next direct debit." : "Nothing due. Thank you."} Card payments would arrive in a later phase.</p>
        <button type="button" className="pt-btn is-ghost" onClick={() => requestStatement(familyId)}>Email me a statement</button>
      </section>
      {funding.length > 0 && (
        <section className="pt-card">
          <b>Funding on file</b>
          <ul className="pt-list">
            {funding.map((f) => (
              <li key={f.id}><span>{f.scheme}<small>{s.children.find((c) => c.id === f.childId)?.first}, {f.hours} hours a week</small></span><span className="pt-chip is-ok">{f.status === "active" ? "Active" : f.status}</span></li>
            ))}
          </ul>
        </section>
      )}
      <section className="pt-card">
        <b>Recent</b>
        <ul className="pt-list is-tight">
          {lines.map((l) => (
            <li key={l.id}><span>{l.kind}<small>{fmtDate(l.date)}, {l.ref}</small></span><span className={"pt-amt" + (l.amount < 0 ? " is-credit" : "")}>{eur(l.amount)}</span></li>
          ))}
        </ul>
      </section>
      <p className="pt-small pt-pad-x">All amounts are fictional demo rates.</p>
    </div>
  );
}
