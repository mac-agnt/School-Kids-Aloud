/* Daily care: the afternoon's routine, allergy and dietary needs for the
   children in today (restricted), and the incident log. Safeguarding concerns
   go to the centre manager only; no agent reads or acts on them. */
import { useState } from "react";
import { Btn, Card, Chip, Drawer, SectionHead } from "../../components/ui";
import { CENTRES, centreById, empName, fmtDate } from "../seed";
import { can, nowTime, useSka } from "../store";
import { Field, RecordLink, Restricted, RestrictedTag, Table, cls } from "../ui";
import type { CentreId, Incident } from "../types";
import { closeIncident, recordIncident, type IncidentInput } from "./actions";
import { CentreDot, todayRows } from "./shared";

const ROUTINE: [string, string, string][] = [
  ["13:20", "Infant collections", "Junior and senior infants collected from class or walked from school"],
  ["14:00", "Hot meal", "Cooked meal served in each centre, dietary plates labelled by name"],
  ["14:20", "Senior collections", "First to sixth class walked over in their groups"],
  ["15:00", "Homework club", "Quiet room with staff support, reading for the younger groups"],
  ["16:00", "Activities", "Art, games, outdoor play or the week's project"],
  ["16:30", "Tea", "Light tea and fruit"],
  ["17:00", "Free play and home time", "Collections until 18:00. Late collection fee applies after 18:00."],
];
const ACTIVITIES: Record<CentreId, string> = {
  broombridge: "Christmas card making in the hall",
  pelletstown: "Indoor football and the lego challenge",
  castleknock: "Rehearsal for Friday's carol singing",
  phoenix: "Sensory room sessions and a short walk in the grounds",
  luttrellstown: "Baking gingerbread with the older group",
};

export default function DailyCare() {
  const s = useSka();
  const [rec, setRec] = useState(false);
  const now = nowTime(s);
  const rows = todayRows(s, s.centre).filter((r) => r.att.state !== "absent");
  const flagged = rows.filter((r) => r.child.medical || r.child.dietary || r.child.needs);
  const centres = CENTRES.filter((c) => s.centre === "all" || c.id === s.centre);
  const incidents = s.incidents.filter((i) => s.centre === "all" || i.centreId === s.centre).slice().sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  const nowIdx = ROUTINE.findIndex((r, i) => r[0] <= now && (!ROUTINE[i + 1] || ROUTINE[i + 1][0] > now));

  return (
    <>
      <div className="sk-grid is-main">
        <Card title="This afternoon" meta={"Tuesday 15 December · now " + now}>
          <ol className="cc-routine">
            {ROUTINE.map(([t, l, d], i) => (
              <li key={t} className={cls(i < nowIdx && "is-past", i === nowIdx && "is-now")}>
                <span className="cc-routine-t sk-num">{t}</span>
                <span className="cc-routine-b"><b>{l}</b><span>{d}</span></span>
                {i === nowIdx && <Chip tone="accent">Now</Chip>}
              </li>
            ))}
          </ol>
        </Card>
        <Card title="Activities today">
          <div className="sk-list">
            {centres.map((c) => (
              <div key={c.id} className="sk-item">
                <CentreDot id={c.id} />
                <div className="sk-item-main">
                  <div className="sk-item-title">{c.name}</div>
                  <div className="sk-item-sub">{ACTIVITIES[c.id]}</div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <SectionHead title="Allergies, diet and care needs" meta={flagged.length + " of the " + rows.length + " children in today"} actions={<RestrictedTag what="medical" />} />
      {can("medical", s.role) ? (
        <Restricted what="medical" refId={"dailycare:" + s.centre}>
          <Card pad={false}>
            <Table
              rows={flagged}
              rowKey={(r) => r.child.id}
              max={12}
              cols={[
                { key: "n", label: "Child", width: "1.3fr", sort: (r) => r.child.last, render: (r) => <RecordLink id={r.child.id} /> },
                { key: "c", label: "Centre", width: ".9fr", sort: (r) => r.centreId, render: (r) => <span className="sk-row"><CentreDot id={r.centreId} />{centreById(r.centreId)?.name}</span> },
                { key: "m", label: "Medical", width: "1.8fr", render: (r) => <span className="cc-wrap">{r.child.medical || "None recorded"}</span> },
                { key: "d", label: "Diet", width: "1.2fr", render: (r) => r.child.dietary ? <Chip tone="warn">{r.child.dietary}</Chip> : <span className="sk-muted">None</span> },
                { key: "x", label: "Needs", width: "1.3fr", render: (r) => <span className="sk-muted cc-wrap">{r.child.needs}</span> },
                { key: "k", label: "Confirmed by family", width: ".9fr", render: (r) => <span className="sk-muted">{fmtDate(r.child.medicalConfirmed)}</span> },
              ]}
            />
          </Card>
        </Restricted>
      ) : (
        <div className="cc-locked">
          <Restricted what="medical" refId="dailycare">{null}</Restricted>
          <p className="sk-muted">Medical, dietary and additional needs are visible to centre managers and childcare staff. Switch role to see the list the room uses at meal times.</p>
        </div>
      )}

      <SectionHead title="Incident and medication log" meta={incidents.filter((i) => i.status === "open").length + " open"} actions={<Btn variant="solid" size="sm" onClick={() => setRec(true)}>Record incident</Btn>} />
      <Card pad={false}>
        <Table<Incident>
          rows={incidents}
          rowKey={(i) => i.id}
          cols={[
            { key: "id", label: "Ref", width: ".7fr", render: (i) => <span className="sk-num">{i.id}</span> },
            { key: "d", label: "Date", width: ".7fr", sort: (i) => i.date, render: (i) => fmtDate(i.date) },
            { key: "c", label: "Child", width: "1.2fr", render: (i) => <RecordLink id={i.childId} /> },
            { key: "k", label: "Type", width: ".8fr", render: (i) => <Chip tone={i.kind === "Medication" ? "info" : "neutral"}>{i.kind}</Chip> },
            { key: "s", label: "What happened", width: "2.4fr", render: (i) => <Restricted what="medical" refId={i.id} audit={false} inline><span className="cc-wrap">{i.summary}</span></Restricted> },
            { key: "b", label: "Recorded by", width: "1fr", render: (i) => <span className="sk-muted">{i.recordedBy.startsWith("e-") ? empName(i.recordedBy) : i.recordedBy}</span> },
            { key: "st", label: "", width: "1fr", end: true, render: (i) => i.status === "open" ? <Btn size="sm" onClick={() => closeIncident(i.id)}>Close after follow-up</Btn> : <Chip tone="ok">Closed</Chip> },
          ]}
        />
      </Card>
      <p className="sk-muted cc-foot">Safeguarding concerns are not listed here. They go straight to the centre manager under the Child Safeguarding Statement and are hidden from agents.</p>
      {rec && <IncidentSheet onClose={() => setRec(false)} />}
    </>
  );
}

export function IncidentSheet({ onClose, centreId, childId }: { onClose: () => void; centreId?: CentreId; childId?: string }) {
  const s = useSka();
  const c0 = (centreId || (s.centre !== "all" ? s.centre : "castleknock")) as CentreId;
  const [centre, setCentre] = useState<CentreId>(c0);
  const kids = todayRows(s, centre).filter((r) => r.att.state !== "absent");
  const [kid, setKid] = useState(childId || kids[0]?.child.id || "");
  const [kind, setKind] = useState<IncidentInput["kind"]>("Accident");
  const [summary, setSummary] = useState("");
  const [told, setTold] = useState(false);
  const sg = kind === "Safeguarding concern";
  return (
    <Drawer open onClose={onClose} title="Record an incident" sub="Saved to the child's record with your name and the time. Families are informed by a person, not an agent.">
      <div className="sk-form">
        {!centreId && (
          <Field label="Centre">
            <select value={centre} onChange={(e) => { setCentre(e.target.value as CentreId); setKid(""); }}>
              {CENTRES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </Field>
        )}
        <Field label="Child">
          <select value={kid} onChange={(e) => setKid(e.target.value)}>
            <option value="">Choose a child</option>
            {kids.map((r) => <option key={r.child.id} value={r.child.id}>{r.child.first} {r.child.last}</option>)}
          </select>
        </Field>
        <Field label="Type">
          <select value={kind} onChange={(e) => setKind(e.target.value as IncidentInput["kind"])}>
            <option>Accident</option>
            <option>Incident</option>
            <option>Medication</option>
            <option>Safeguarding concern</option>
          </select>
        </Field>
        <div className="is-wide">
          <Field label={sg ? "What you saw or were told" : "What happened and what you did"} hint={sg ? "Facts only, in the words used. This goes to the centre manager alone." : "Time, where, any first aid given"}>
            <textarea value={summary} onChange={(e) => setSummary(e.target.value)} />
          </Field>
        </div>
        {!sg && (
          <label className="cc-check is-wide">
            <input type="checkbox" checked={told} onChange={(e) => setTold(e.target.checked)} /> Parent or guardian already informed
          </label>
        )}
      </div>
      {sg && <div className="sk-note is-warn cc-gap"><b>Safeguarding route.</b> This is sent to the centre manager only. It is not shown in the incident log, not read by any agent and not shared with the family through Pulse.</div>}
      <div className="cc-sheet-actions">
        <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
        <Btn variant="primary" disabled={!kid || summary.trim().length < 6} onClick={() => { recordIncident({ childId: kid, centreId: centre, kind, summary: summary.trim(), parentInformed: told }); onClose(); }}>
          {sg ? "Send to manager" : "Save incident"}
        </Btn>
      </div>
    </Drawer>
  );
}
