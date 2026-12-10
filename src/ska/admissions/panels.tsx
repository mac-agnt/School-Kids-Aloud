/* The admissions journey on one record: what to do next at each stage, the
   registration with every field's source, and onboarding to the first day.
   Used by the record drawer and the Admissions tabs, so both act the same. */
import { useState } from "react";
import { Btn, Chip } from "../../components/ui";
import { Field, Facts, Lock, RecordLink, Restricted, Steps, StageChip, cls, fmtDay } from "../ui";
import { can, toast, update, useSka, nowIso, log, actor, type SkaState } from "../store";
import { app, centreName, centrePlaces, child, fam, matchReasons, primaryOf, regProgress, serviceLabel, waitlist } from "../derive";
import {
  ackPolicy, addToWaitlist, approveRegistration, completeStep, logContact, prepareReminder, prepareWelcome, releaseOffer, reserveOffer,
  respondOffer, sendComm, sendOffer, setRegField, submitRegistration,
} from "../actions";
import { CENTRES, DEMO_DATE, fmtDate, addDays, daysBetween } from "../seed";
import { ONBOARD_STEPS, type Application, type CentreId, type OnboardStep, type RegField, type Registration } from "../types";

export const JOURNEY = ["Enquiry", "Waiting list", "Offer", "Registration", "Allocation", "Onboarding", "First day"];

/** Where an application is on the seven-step journey. */
export function journeyAt(s: SkaState, a: Application): number {
  if (a.stage === "new" || a.stage === "contacted") return 0;
  if (a.stage === "waitlist") return 1;
  if (a.stage === "offered") return 2;
  if (a.stage === "accepted" || a.stage === "registration") return 3;
  if (a.stage === "enrolled") {
    const ob = s.onboarding.find((o) => o.appId === a.id);
    if (!ob) return 7;
    if (ob.steps.firstday) return 7;
    if (!ob.steps.allocated) return 4;
    if (ob.steps.start) return 6;
    return 5;
  }
  return 0;
}

const canAdmit = (s: SkaState) => can("admissions", s.role);

/* ── next step for an application, by stage ────────────────────────────── */
export function NextStep({ appId }: { appId: string }) {
  const s = useSka();
  const a = app(s, appId);
  const [note, setNote] = useState("");
  const [err, setErr] = useState("");
  const [expires, setExpires] = useState(7);
  const [centre, setCentre] = useState<CentreId | "">("");
  if (!a) return null;
  const c = child(s, a.childId);
  const offer = s.offers.find((o) => o.appId === a.id && ["reserved", "sent", "accepted"].includes(o.status));
  const reg = s.registrations.find((r) => r.appId === a.id);
  const svc = a.service === "preschool" ? "preschool" : "afterschool";
  const target = (centre || a.centreId) as CentreId;
  const p = centrePlaces(s, target, svc, a.intake);
  const allowed = canAdmit(s);
  const guard = (fn: () => void) => () => {
    if (!allowed) return toast("Your role can view admissions but not change them", "warn");
    fn();
  };

  const reserve = guard(() => {
    const r = reserveOffer(a.id, { centreId: target, expiresIn: expires });
    if (!r.ok) return setErr(r.why || "Could not reserve");
    setErr("");
    toast("Place held for " + c?.first + " at " + centreName(target) + ". " + (p.available - 1) + " left.");
  });

  if (a.stage === "new" || a.stage === "contacted") {
    return (
      <div className="ska-next">
        <p className="ska-next-lead">
          {a.stage === "new" ? "New enquiry. Nobody has spoken to the family yet." : "Contacted on " + fmtDate(a.lastContact) + "."}{" "}
          {p.available ? p.available + " place" + (p.available === 1 ? "" : "s") + " free at " + centreName(a.centreId) + " for " + a.intake + "." : "No place free at " + centreName(a.centreId) + " for " + a.intake + "."}
        </p>
        <Field label="Contact note">
          <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Spoke to the parent about days and start date" />
        </Field>
        <div className="sk-row">
          <Btn variant="primary" size="sm" onClick={guard(() => { logContact(a.id, note || "Called the family to talk through days and start date"); setNote(""); toast("Contact logged"); })}>Log contact</Btn>
          <Btn size="sm" onClick={guard(() => { addToWaitlist(a.id); toast(c?.first + " added to the " + centreName(a.centreId) + " waiting list. Confirmation sent (simulated)."); })}>Add to waiting list</Btn>
          {p.available > 0 && <Btn size="sm" onClick={reserve}>Reserve a place</Btn>}
        </div>
        {err && <p className="sk-field-err">{err}</p>}
      </div>
    );
  }
  if (a.stage === "waitlist") {
    const list = waitlist(s, a.centreId, a.service, a.intake);
    const pos = list.find((x) => x.app.id === a.id)?.position || 0;
    return (
      <div className="ska-next">
        <p className="ska-next-lead">Position {pos} of {list.length} on the {centreName(a.centreId)} {serviceLabel(a.service).toLowerCase()} list for {a.intake}.</p>
        <ul className="ska-reasons">{matchReasons(s, a).map((r) => <li key={r}>{r}</li>)}</ul>
        <div className="sk-form">
          <Field label="Centre">
            <select value={centre || a.centreId} onChange={(e) => setCentre(e.target.value as CentreId)}>
              {CENTRES.map((x) => {
                const q = centrePlaces(s, x.id, svc, a.intake);
                return <option key={x.id} value={x.id}>{x.name} ({q.available} free)</option>;
              })}
            </select>
          </Field>
          <Field label="Hold the place for">
            <select value={expires} onChange={(e) => setExpires(Number(e.target.value))}>
              {[3, 5, 7, 10].map((n) => <option key={n} value={n}>{n} days, until {fmtDate(addDays(DEMO_DATE, n))}</option>)}
            </select>
          </Field>
        </div>
        <div className="sk-row">
          <Btn variant="primary" size="sm" disabled={p.available < 1} onClick={reserve}>{p.available < 1 ? "No place free" : "Reserve this place"}</Btn>
          <span className="sk-muted">A person approves every offer. The ranking only suggests.</span>
        </div>
        {err && <p className="sk-field-err">{err}</p>}
      </div>
    );
  }
  if (a.stage === "offered" && offer) {
    return (
      <div className="ska-next">
        <p className="ska-next-lead">
          {offer.status === "reserved" ? "Place held at " + centreName(offer.centreId) + ", not yet sent to the family." : "Offer sent. The family has until " + fmtDate(offer.expires, true) + " to reply."}
          {" "}It counts as reserved, so nobody else can be offered it.
        </p>
        <div className="sk-row">
          {offer.status === "reserved" && <Btn variant="primary" size="sm" onClick={guard(() => { sendOffer(offer.id); toast("Offer sent to " + primaryOf(s, a.familyId)?.first + " (simulated email)"); })}>Send offer</Btn>}
          {offer.status === "sent" && (
            <>
              <Btn variant="primary" size="sm" onClick={guard(() => { respondOffer(offer.id, true); toast("Accepted. Registration opened with the enquiry details already filled in."); })}>Parent accepts</Btn>
              <Btn size="sm" onClick={guard(() => { respondOffer(offer.id, false); toast("Declined. The place is free again.", "info"); })}>Parent declines</Btn>
            </>
          )}
          <Btn size="sm" variant="ghost" onClick={guard(() => { releaseOffer(offer.id); toast("Place released", "info"); })}>Release place</Btn>
        </div>
        {offer.status === "sent" && <p className="sk-muted">In the live system the parent answers from the email or portal. Here you record their answer.</p>}
      </div>
    );
  }
  if ((a.stage === "registration" || a.stage === "accepted") && reg) return <RegistrationPanel regId={reg.id} compact />;
  if (a.stage === "enrolled") return <OnboardingPanel appId={a.id} />;
  if (a.stage === "declined" || a.stage === "withdrawn") return <p className="sk-muted">Closed: {a.stage}. The record stays for history.</p>;
  return null;
}

/* ── registration ──────────────────────────────────────────────────────── */
const SECTION: Record<RegField["section"], string> = {
  guardian: "Parent or guardian", child: "Child", attendance: "Place", contacts: "Contacts and collection", health: "Health", consents: "Consents", funding: "Funding",
};
const SRC: Record<RegField["source"], [string, string]> = {
  enquiry: ["From enquiry", "is-enq"], family: ["From family record", "is-enq"], parent: ["Parent", "is-parent"], staff: ["Staff", "is-staff"], missing: ["Missing", "is-missing"],
};
/** Plausible answers a parent would type, used by "Complete as parent". */
function parentAnswer(f: RegField, s: SkaState, r: Registration): string {
  const c = child(s, r.childId);
  const g = primaryOf(s, r.familyId);
  switch (f.key) {
    case "address": return "22 Royal Canal Avenue, Ashtown, Dublin 15";
    case "eircode": return "D15 R2K7";
    case "g2name": return "";
    case "emergency": return "Peadar " + (c?.last || "") + ", 087 554 1290";
    case "collectors": return (g ? g.first + " " + g.last : "Parent") + ", Peadar " + (c?.last || "");
    case "medical": return "None";
    case "dietary": return "None";
    case "gp": return "Dr Ní Bhriain, 01 838 2290";
    case "needs": return "None";
    case "photos": return "Yes";
    case "sunscreen": return "Yes";
    case "outings": return "Yes";
    case "ppsn": return "•••••••41A";
    case "ncs": return "Not claiming";
    default: return f.value || "Provided";
  }
}
export function completeAsParent(regId: string) {
  update((d) => {
    const r = d.registrations.find((x) => x.id === regId);
    if (!r) return;
    let n = 0;
    r.fields.forEach((f) => {
      if (f.value) return;
      const v = parentAnswer(f, d, r);
      if (!v) return;
      f.value = v;
      f.source = "parent";
      n++;
    });
    if (r.status === "sent") r.status = "in_progress";
    const g = primaryOf(d, r.familyId);
    log(d, { who: (g ? g.first + " " + g.last : "Parent"), kind: "parent", text: "Completed " + n + " registration fields online (simulated)", ref: r.appId });
  });
}

export function RegistrationPanel({ regId, compact }: { regId: string; compact?: boolean }) {
  const s = useSka();
  const r = s.registrations.find((x) => x.id === regId);
  const [edit, setEdit] = useState<string | null>(null);
  const [val, setVal] = useState("");
  const [err, setErr] = useState("");
  if (!r) return null;
  const a = app(s, r.appId)!;
  const prog = regProgress(s, r);
  const g = primaryOf(s, r.familyId);
  const allowed = canAdmit(s);
  const sections = Object.keys(SECTION) as RegField["section"][];
  const approve = () => {
    if (!allowed) return toast("Only admissions staff, a centre manager or Jade can approve a registration", "warn");
    const res = approveRegistration(r.id);
    if (!res.ok) return setErr(res.why || "");
    setErr("");
    toast(child(s, r.childId)?.first + " is enrolled. Capacity, starters and onboarding updated.");
  };
  return (
    <div className="ska-reg">
      <div className="ska-reg-head">
        <div>
          <div className="ska-reg-pct"><span className="sk-num">{prog.pct}%</span> complete</div>
          <div className="sk-muted">
            {prog.reused} of {r.fields.length} fields carried over from the enquiry and family record. {prog.missing.length ? prog.missing.length + " still missing." : "Nothing missing."}
          </div>
        </div>
        <Chip tone={r.status === "approved" ? "ok" : r.status === "submitted" ? "accent" : "neutral"}>
          {{ draft: "Draft", sent: "Sent to family", in_progress: "Parent filling in", submitted: "Submitted", approved: "Approved" }[r.status]}
        </Chip>
      </div>
      <div className="ska-reg-bar"><span style={{ transform: `scaleX(${prog.pct / 100})` }} /></div>

      {!compact && sections.map((sec) => {
        const fs = r.fields.filter((f) => f.section === sec);
        if (!fs.length) return null;
        return (
          <section key={sec} className="ska-reg-sec">
            <h4>{SECTION[sec]}</h4>
            {fs.map((f) => {
              const [l, c] = SRC[f.source];
              const value = f.restricted ? (
                <Restricted what={f.restricted} refId={r.childId} inline audit={false}>{f.value || <em className="sk-muted">Not given</em>}</Restricted>
              ) : f.value || <em className="sk-muted">Not given</em>;
              return (
                <div key={f.key} className={cls("ska-reg-row", !f.value && f.required && "is-missing")}>
                  <span className="ska-reg-label">
                    {f.label}
                    {f.required ? "" : <span className="sk-muted"> (optional)</span>}
                    {f.restricted && <span className="ska-reg-lock" title="Restricted field"><Lock size={10} /></span>}
                  </span>
                  {edit === f.key ? (
                    <span className="ska-reg-edit">
                      <input className="sk-input" autoFocus value={val} onChange={(e) => setVal(e.target.value)} onKeyDown={(e) => {
                        if (e.key === "Enter") { setRegField(r.id, f.key, val, "staff"); setEdit(null); toast(f.label + " saved"); }
                        if (e.key === "Escape") setEdit(null);
                      }} />
                      <Btn size="sm" variant="primary" onClick={() => { setRegField(r.id, f.key, val, "staff"); setEdit(null); toast(f.label + " saved"); }}>Save</Btn>
                    </span>
                  ) : (
                    <span className="ska-reg-val">{value}</span>
                  )}
                  <span className={cls("ska-src", c)}>{l}</span>
                  {r.status !== "approved" && edit !== f.key && (!f.restricted || can(f.restricted, s.role)) && (
                    <button type="button" className="ska-reg-editbtn" onClick={() => { setEdit(f.key); setVal(f.value); }} aria-label={"Edit " + f.label}>Edit</button>
                  )}
                </div>
              );
            })}
          </section>
        );
      })}

      <section className="ska-reg-sec">
        <h4>Policies to acknowledge</h4>
        {prog.policies.map(({ policy, ok }) => (
          <div key={policy.id} className="ska-reg-row">
            <span className="ska-reg-label">{policy.title} <span className="sk-muted">v{policy.version}</span></span>
            <span className="ska-reg-val">{ok ? "Acknowledged" : "Not yet"}</span>
            <span className={cls("ska-src", ok ? "is-parent" : "is-missing")}>{ok ? "Parent" : "Missing"}</span>
            {!ok && r.status !== "approved" && (
              <button type="button" className="ska-reg-editbtn" onClick={() => { ackPolicy(r.familyId, policy.id, r.id); toast(policy.title + " acknowledged for the family (simulated)"); }}>Record</button>
            )}
          </div>
        ))}
      </section>

      {r.status !== "approved" && (
        <div className="sk-row ska-reg-actions">
          {prog.missing.length > 0 && (
            <Btn size="sm" onClick={() => { completeAsParent(r.id); toast((g?.first || "The parent") + " filled in the rest online (simulated)"); }}>Complete as parent</Btn>
          )}
          {!prog.policies.every((p) => p.ok) && (
            <Btn size="sm" onClick={() => { prog.policies.filter((p) => !p.ok).forEach((p) => ackPolicy(r.familyId, p.policy.id, r.id)); toast("Policies acknowledged by the parent (simulated)"); }}>Acknowledge as parent</Btn>
          )}
          {r.status !== "submitted" && prog.done && <Btn size="sm" onClick={() => { submitRegistration(r.id); toast("Registration submitted"); }}>Submit as parent</Btn>}
          <Btn size="sm" variant="primary" disabled={!prog.done} onClick={approve}>{prog.done ? "Approve and enrol" : "Approve when complete"}</Btn>
        </div>
      )}
      {err && <p className="sk-field-err">{err}</p>}
      {r.status === "approved" && <p className="sk-muted">Approved by {r.approvedBy?.startsWith("e-") ? "Megan Doherty" : r.approvedBy} on {fmtDate(r.approved || DEMO_DATE)}. Values written to the child and family records.</p>}
      {compact && (
        <p className="sk-muted">Full form on the <RecordLink id={a.id} tab="registration">registration</RecordLink> view or Admissions › Registration.</p>
      )}
    </div>
  );
}

/* ── onboarding ────────────────────────────────────────────────────────── */
export function OnboardingPanel({ appId }: { appId: string }) {
  const s = useSka();
  const ob = s.onboarding.find((o) => o.appId === appId);
  const a = app(s, appId);
  if (!ob || !a) return <p className="sk-muted">No onboarding record.</p>;
  const c = child(s, ob.childId);
  const doneN = ONBOARD_STEPS.filter(([k]) => ob.steps[k]).length;
  const next = ONBOARD_STEPS.find(([k]) => !ob.steps[k]);
  const days = daysBetween(DEMO_DATE, ob.start);
  const welcomeMsg = s.comms.find((m) => m.familyId === a.familyId && m.templateId === "TPL-08");
  const act = (k: OnboardStep) => {
    if (k === "welcome") {
      const id = prepareWelcome(appId);
      toast("Welcome pack drafted from " + c?.first + "'s record. Review it before it goes.");
      return id;
    }
    completeStep(appId, k);
    toast(ONBOARD_STEPS.find((x) => x[0] === k)![1] + " for " + c?.first);
  };
  return (
    <div className="ska-onb">
      <div className="sk-row is-between">
        <div>
          <b>{c?.first} starts {fmtDay(ob.start)}</b> <span className="sk-muted">at {centreName(ob.centreId)}, in {days} days</span>
        </div>
        <span className="sk-muted">{doneN} of {ONBOARD_STEPS.length} done</span>
      </div>
      <ol className="ska-onb-list">
        {ONBOARD_STEPS.map(([k, l]) => {
          const st = ob.steps[k];
          return (
            <li key={k} className={cls(st && "is-done", next?.[0] === k && "is-next")}>
              <span className="ska-onb-dot" aria-hidden="true" />
              <span className="ska-onb-label">{l}</span>
              <span className="sk-muted">{st ? (st.by + ", " + fmtDate(st.at.slice(0, 10))) : next?.[0] === k ? "Next" : ""}</span>
              {!st && next?.[0] === k && (
                <Btn size="sm" variant="primary" onClick={() => act(k)}>
                  {k === "welcome" ? "Prepare welcome pack" : k === "firstday" ? "Complete checklist" : k === "start" ? "Confirm start date" : "Mark done"}
                </Btn>
              )}
            </li>
          );
        })}
      </ol>
      <div className="sk-row">
        {welcomeMsg && welcomeMsg.status === "draft" && (
          <Btn size="sm" variant="primary" onClick={() => { sendComm(welcomeMsg.id); toast("Welcome pack sent (simulated, nothing leaves the demo)"); }}>Send welcome pack</Btn>
        )}
        <Btn size="sm" onClick={() => { prepareReminder(appId); toast("Reminder scheduled for three days before the start (simulated)"); }}>Schedule start reminder</Btn>
      </div>
      <p className="sk-muted">Welcome pack, policies and the first-day checklist are generated from the record. Staff review before anything is sent.</p>
    </div>
  );
}

/* ── provenance: the submission exactly as it arrived ─────────────────── */
export function Provenance({ appId }: { appId: string }) {
  const s = useSka();
  const a = app(s, appId);
  if (!a) return null;
  const reg = s.registrations.find((r) => r.appId === a.id);
  const reused = reg ? reg.fields.filter((f) => f.source === "enquiry" || f.source === "family").length : 0;
  return (
    <div className="ska-prov">
      <p className="sk-muted">
        Arrived by {a.submission.channel} on {fmtDate(a.submission.received.slice(0, 10), true)} at {a.submission.received.slice(11, 16)} (ref {a.submission.ref}).
        {reg ? " " + reused + " of these answers were reused in the registration, not retyped." : " Every answer below carries through to the offer and registration."}
      </p>
      <Facts cols={2} items={a.submission.fields.filter(([, v]) => v).map(([k, v]) => [k, v])} />
    </div>
  );
}

/** One-line summary for lists. */
export function AppLine({ a }: { a: Application }) {
  const s = useSka();
  const f = fam(s, a.familyId);
  return (
    <span>
      <RecordLink id={a.childId} /> <span className="sk-muted">· {f?.name} family · {centreName(a.centreId)} · {a.days.join(" ")}</span> <StageChip stage={a.stage} />
    </span>
  );
}

export const nowStamp = () => nowIso().slice(11, 16);
export { actor };
