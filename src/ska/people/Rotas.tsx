/* People › Rotas. The week by centre and day, rostered against what the
   configured staffing rule needs. Story 4 lives here: record an absence, see
   the gap, look at ranked cover, and have a manager confirm it. The agent
   proposes; it never moves anyone. */
import { useMemo, useState } from "react";
import { Btn, Card, Chip, SectionHead } from "../../components/ui";
import { centreById, empName, fmtDate } from "../seed";
import { coverOptions, coverage } from "../derive";
import { useSka } from "../store";
import { takeIntent } from "../bridge";
import { Field, RecordLink, Restricted, cls } from "../ui";
import type { CentreId, Shift } from "../types";
import { absence, askManager, confirmCover } from "./actions";
import { canConfirmCover, centreLabel, centresIn, dayLabel, peak, ROTA_WEEK } from "./shared";
import CoverageChart from "./CoverageChart";

const REASONS = ["Sick", "Family emergency", "Bereavement", "Medical appointment", "Other"];

export default function Rotas() {
  const s = useSka();
  const [sel, setSel] = useState<{ centreId: CentreId; date: string }>(() =>
    takeIntent<{ centreId: CentreId; date: string }>("people:rota") || { centreId: "castleknock", date: "2026-12-16" });
  const centres = centresIn(s.centre);
  const grid = useMemo(() => centres.map((c) => ({ c, days: ROTA_WEEK.map((date) => ({ date, cov: coverage(s, c.id, date) })) })), [s, centres]);
  const shortCount = grid.reduce((t, r) => t + r.days.filter((d) => d.cov.short).length, 0);

  return (
    <>
      <Card pad={false} title="Week of 14 December" meta={shortCount ? shortCount + (shortCount === 1 ? " centre day" : " centre days") + " below the configured rule" : "Every centre day meets the configured rule"} className="pp-rota-card">
        <div className="pp-rota" style={{ ["--n" as string]: String(ROTA_WEEK.length) }}>
          <div className="pp-rota-h" />
          {ROTA_WEEK.map((d) => <div key={d} className="pp-rota-h">{dayLabel(d)}</div>)}
          {grid.map(({ c, days }) => (
            <div key={c.id} className="pp-rota-row">
              <div className="pp-rota-c">
                <span className="sk-centre-dot" style={{ background: c.colour }} />
                {centreLabel(c.id)}
              </div>
              {days.map(({ date, cov }) => {
                const on = sel.centreId === c.id && sel.date === date;
                const staff = s.shifts.filter((x) => x.centreId === c.id && x.date === date && x.start >= "12:00");
                return (
                  <button key={date} type="button" className={cls("pp-cell", cov.short && "is-short", on && "is-on")} onClick={() => setSel({ centreId: c.id, date })}
                    aria-label={centreLabel(c.id) + " " + dayLabel(date) + ": " + peak(cov).staff + " of " + peak(cov).required + " staff"}>
                    <span className="pp-cell-n"><b>{peak(cov).staff}</b> of {peak(cov).required}</span>
                    <span className="pp-cell-k">{cov.kids} children</span>
                    <span className="pp-cell-dots" aria-hidden="true">
                      {staff.map((x) => <i key={x.id} className={"is-" + x.status} />)}
                    </span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </Card>
      <Day centreId={sel.centreId} date={sel.date} />
    </>
  );
}

function Day({ centreId, date }: { centreId: CentreId; date: string }) {
  const s = useSka();
  const c = centreById(centreId)!;
  const cov = coverage(s, centreId, date);
  const shifts = s.shifts.filter((x) => x.centreId === centreId && x.date === date).sort((a, b) => a.start.localeCompare(b.start));
  const [absenceFor, setAbsenceFor] = useState<string | null>(null);
  const [reason, setReason] = useState(REASONS[0]);
  const [showCover, setShowCover] = useState(false);
  const options = useMemo(() => (cov.short || showCover ? coverOptions(s, centreId, date) : []), [s, centreId, date, cov.short, showCover]);
  const coverShifts = shifts.filter((x) => x.status === "cover");
  const proposal = s.proposals.find((p) => p.kind === "cover" && p.agentId === "workforce" && p.status === "pending" && (p.title.includes(c.name) || p.detail.includes(c.name)));
  const mayConfirm = canConfirmCover(s, centreId);
  const trail = s.log.filter((l) => l.centreId === centreId && /cover|absence|staffing rule|staff for|Coverage/i.test(l.text)).slice(0, 6);
  const worst = cov.short ? peak(cov) : null;

  return (
    <>
      <SectionHead title={c.name + ", " + dayLabel(date)} meta={cov.kids + " children expected, configured rule 1 to " + cov.ratio} />
      <div className="sk-grid is-main">
        <div className="sk-grid">
          {cov.short && worst ? (
            <div className="sk-note is-warn" role="status">
              <b>{worst.staff} staff for {worst.children} children at {worst.t}.</b> The configured rule needs {worst.required} from {cov.window}.
              {" "}This is a calculation from the configured rule, not a compliance finding. A manager decides the cover.
            </div>
          ) : coverShifts.length ? (
            <div className="sk-note is-ok" role="status">
              <b>Back to {peak(cov).staff} of {peak(cov).required}.</b> {coverShifts.map((x) => empName(x.empId)).join(", ")} covering{coverShifts[0].coverFor ? " for " + empName(coverShifts[0].coverFor) : ""}.
            </div>
          ) : null}

          <Card pad={false} title="Rostered" meta={shifts.filter((x) => x.status !== "absent").length + " on, " + shifts.filter((x) => x.status === "absent").length + " absent"}>
            <div className="sk-list pp-shifts">
              {shifts.map((x) => (
                <ShiftRow key={x.id} x={x} open={absenceFor === x.id} onOpen={() => { setAbsenceFor(absenceFor === x.id ? null : x.id); setReason(REASONS[0]); }}
                  reason={reason} setReason={setReason}
                  onConfirm={() => { absence(x.id, x.empId, reason); setAbsenceFor(null); setShowCover(true); }} />
              ))}
              {shifts.length === 0 && <p className="sk-muted" style={{ padding: "16px 20px" }}>No one rostered.</p>}
            </div>
          </Card>

          <Card title="Staff in the room through the afternoon" meta="Required comes from the configured ratio and the usual arrival pattern">
            <CoverageChart slots={cov.slots} />
          </Card>
        </div>

        <div className="sk-grid">
          <Card title="Cover" meta={cov.short ? "Ranked by availability, vetting, first aid, relief role and travel" : "Nothing needed"}
            actions={!cov.short && <Btn size="sm" variant="ghost" onClick={() => setShowCover((v) => !v)}>{showCover ? "Hide options" : "Show options"}</Btn>}>
            {proposal && cov.short && (
              <div className="sk-note pp-agent-note">
                <b>Workforce Coordinator suggests:</b> {proposal.detail} It proposes only. {mayConfirm ? "You confirm." : "Gráinne Moran confirms."}
              </div>
            )}
            {!cov.short && !showCover && <p className="sk-muted">{c.name} meets the configured rule on {dayLabel(date)}.</p>}
            {(cov.short || showCover) && options.length === 0 && <p className="sk-muted">No one free who is not already rostered.</p>}
            {(cov.short || showCover) && (
              <ol className="pp-cover">
                {options.map((o, i) => (
                  <li key={o.emp.id} className={cls(i === 0 && o.suitable && "is-top")}>
                    <div className="pp-cover-head">
                      <span className="pp-rank">{i + 1}</span>
                      <div className="sk-item-main">
                        <div className="sk-item-title"><RecordLink id={o.emp.id} /></div>
                        <div className="sk-item-sub">{o.emp.role}, {centreLabel(o.emp.centreId)}</div>
                      </div>
                      {o.suitable ? <Chip tone="ok">Suitable</Chip> : <Chip tone="warn">Check</Chip>}
                    </div>
                    <div className="pp-reasons">
                      {o.notes.map((n) => <span key={n} className={cls("pp-reason", /^Not|renewal|expired/.test(n) && "is-bad")}>{n}</span>)}
                    </div>
                    {cov.short && (
                      <div className="sk-row" style={{ marginTop: 10 }}>
                        {mayConfirm ? (
                          <Btn size="sm" variant={i === 0 ? "primary" : "secondary"} disabled={!o.vettingOk} onClick={() => confirmCover(centreId, date, o.emp.id)}>
                            Confirm cover
                          </Btn>
                        ) : (
                          <Btn size="sm" variant={i === 0 ? "primary" : "secondary"} disabled={s.tasks.some((t) => !t.done && t.ref === o.emp.id && t.title.startsWith("Confirm " + empName(o.emp.id)))}
                            onClick={() => askManager(centreId, date, o.emp.id)}>
                            {s.tasks.some((t) => !t.done && t.ref === o.emp.id && t.title.startsWith("Confirm " + empName(o.emp.id))) ? "Sent to " + empName(c.managerId).split(" ")[0] : "Ask " + empName(c.managerId).split(" ")[0] + " to confirm"}
                          </Btn>
                        )}
                        {!o.vettingOk && <span className="sk-muted">Vetting must be current before anyone covers.</span>}
                      </div>
                    )}
                  </li>
                ))}
              </ol>
            )}
          </Card>

          <Card title="Audit trail" meta={c.name}>
            {trail.length === 0 ? <p className="sk-muted">Nothing recorded yet.</p> : (
              <div className="sk-list">
                {trail.map((l) => (
                  <div key={l.id} className="sk-item">
                    <div className="sk-item-main">
                      <div className="pp-trail-text">{l.text}</div>
                      <div className="sk-item-sub">{l.who}, {fmtDate(l.at)} {l.at.slice(11, 16)}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}

function ShiftRow({ x, open, onOpen, reason, setReason, onConfirm }: {
  x: Shift; open: boolean; onOpen: () => void; reason: string; setReason: (r: string) => void; onConfirm: () => void;
}) {
  const s = useSka();
  const lv = s.leave.find((l) => l.empId === x.empId && l.from <= x.date && l.to >= x.date && l.status === "approved");
  return (
    <div className={cls("pp-shift", "is-" + x.status)}>
      <div className="pp-shift-row">
        <div className="sk-item-main">
          <div className="sk-item-title"><RecordLink id={x.empId} /></div>
          <div className="sk-item-sub">
            {x.status === "absent" ? (
              <>Absent{lv ? ": " : ""}{lv && <Restricted what="hr" refId={lv.id} audit={false} inline>{lv.note || lv.kind}</Restricted>}</>
            ) : (
              <>{x.start} to {x.end}{x.start < "12:00" ? ", preschool" : ""}{x.status === "cover" && x.coverFor ? ", covering for " + empName(x.coverFor) : ""}</>
            )}
          </div>
        </div>
        {x.status === "absent" ? <Chip tone="bad">Absent</Chip> : x.status === "cover" ? <Chip tone="ok">Cover</Chip> : (
          <Btn size="sm" variant="ghost" onClick={onOpen}>{open ? "Cancel" : "Record absence"}</Btn>
        )}
      </div>
      {open && (
        <div className="pp-absence">
          <Field label="Reason" hint="Kept on the HR record. Only HR and managers see it.">
            <select value={reason} onChange={(e) => setReason(e.target.value)}>
              {REASONS.map((r) => <option key={r}>{r}</option>)}
            </select>
          </Field>
          <Btn size="sm" variant="primary" onClick={onConfirm}>Record absence</Btn>
        </div>
      )}
    </div>
  );
}

