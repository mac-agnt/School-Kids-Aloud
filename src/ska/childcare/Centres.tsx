/* Centres: places per centre (confirmed + reserved + available = capacity),
   then one centre in detail. Places count enrolments, never children in the room. */
import { useState } from "react";
import { Btn, Card, Chip, SectionHead, Stat } from "../../components/ui";
import { CENTRES, COLLECTION_GROUPS, DEMO_DATE, WEEK, centreById, dayOf, fmtDate } from "../seed";
import { useSka, type SkaState } from "../store";
import { centrePlaces, expectedOn, groupPlaces, places, sessionsFor, starters } from "../derive";
import { goTab, setIntent } from "../bridge";
import { Facts, PlacesBar, RecordLink, Table, cls, inCentre } from "../ui";
import type { CentreId } from "../types";
import { CentreDot } from "./shared";

const staffToday = (s: SkaState, c: CentreId, date = DEMO_DATE) => s.shifts.filter((x) => x.centreId === c && x.date === date && x.status !== "absent");

export default function Centres() {
  const s = useSka();
  const [sel, setSel] = useState<CentreId | null>(null);
  if (sel) return <CentreDetail id={sel} onBack={() => setSel(null)} />;
  const total = groupPlaces(s);
  const pre = centrePlaces(s, "luttrellstown", "preschool");
  const list = CENTRES.filter((c) => inCentre(s.centre, c.id));
  return (
    <>
      <div className="cc-total">
        <div className="cc-total-figs">
          <Stat label="Afterschool capacity, January 2027" value={total.capacity} />
          <Stat label="Confirmed" value={total.confirmed} />
          <Stat label="Reserved by open offers" value={total.reserved} tone={total.reserved ? "warn" : undefined} />
          <Stat label="Available" value={total.available} tone="accent" />
        </div>
        <PlacesBar capacity={total.capacity} confirmed={total.confirmed} reserved={total.reserved} />
        <p className="sk-muted">Across all five centres. Preschool at Luttrellstown is counted separately: {pre.confirmed} of {pre.capacity} ECCE places confirmed, {pre.available} available.</p>
      </div>

      <div className="cc-centres">
        {list.map((c, i) => {
          const p = centrePlaces(s, c.id);
          const staff = staffToday(s, c.id);
          const kids = expectedOn(s, c.id, DEMO_DATE).length;
          return (
            <button key={c.id} type="button" className="cc-centre" style={{ ["--i" as string]: String(i) }} onClick={() => setSel(c.id)}>
              <div className="cc-centre-head">
                <CentreDot id={c.id} />
                <div>
                  <b>{c.name}</b>
                  <span>{c.area}</span>
                </div>
                <span className="cc-centre-go" aria-hidden="true">→</span>
              </div>
              <div className="cc-centre-figs">
                <div><span className="sk-big">{p.available}</span><small>available</small></div>
                <div><span className="sk-num">{p.confirmed}</span><small>confirmed</small></div>
                <div><span className="sk-num">{p.reserved}</span><small>reserved</small></div>
                <div><span className="sk-num">{p.capacity}</span><small>capacity</small></div>
              </div>
              <PlacesBar capacity={p.capacity} confirmed={p.confirmed} reserved={p.reserved} />
              <dl className="cc-centre-meta">
                <div><dt>Manager</dt><dd><RecordLink id={c.managerId} muted /></dd></div>
                <div><dt>Today</dt><dd>{kids} children expected, {staff.length} staff on</dd></div>
                <div><dt>Collects from</dt><dd>{c.schools.join(", ")}</dd></div>
                {c.id === "luttrellstown" && <div><dt>Preschool</dt><dd>{pre.confirmed} of {pre.capacity} ECCE places, tracked separately</dd></div>}
              </dl>
            </button>
          );
        })}
      </div>
    </>
  );
}

function CentreDetail({ id, onBack }: { id: CentreId; onBack: () => void }) {
  const s = useSka();
  const c = centreById(id)!;
  const sessions = sessionsFor(id);
  const groups = COLLECTION_GROUPS.filter((g) => g.centreId === id);
  const start = starters(s).filter((e) => e.centreId === id);
  const waiting = s.applications.filter((a) => a.centreId === id && a.stage === "waitlist").length;
  const open = s.applications.filter((a) => a.centreId === id && (a.stage === "new" || a.stage === "contacted")).length;
  const rotaStaff = Array.from(new Set(s.shifts.filter((x) => x.centreId === id && WEEK.includes(x.date)).map((x) => x.empId)));
  return (
    <div className="cc-detail">
      <div className="sk-row is-between cc-detail-head">
        <Btn size="sm" variant="ghost" onClick={onBack}>← All centres</Btn>
        <div className="sk-row">
          <Btn size="sm" onClick={() => { setIntent("admissions:centre", id); goTab("Admissions", "waitlists"); }}>Waiting list ({waiting})</Btn>
          <Btn size="sm" onClick={() => goTab("Childcare", "attendance")}>Today's register</Btn>
        </div>
      </div>
      <div className="cc-detail-title">
        <CentreDot id={id} />
        <div>
          <h2>{c.full}</h2>
          <p className="sk-muted">{c.area} · {c.hours}</p>
        </div>
      </div>

      <div className="sk-grid is-main">
        <Card title="Sessions" meta="Each session holds its own places. Afterschool and preschool never share a count." pad={false}>
          <Table
            rowKey={(x) => x.id}
            rows={sessions}
            cols={[
              { key: "l", label: "Session", width: "2fr", render: (x) => x.label },
              { key: "r", label: "Ratio set", width: ".8fr", render: (x) => "1 to " + x.ratio },
              { key: "c", label: "Confirmed", width: ".8fr", num: true, render: (x) => places(s, x.id).confirmed + " of " + x.capacity },
              { key: "res", label: "Reserved", width: ".7fr", num: true, render: (x) => places(s, x.id).reserved },
              { key: "a", label: "Available", width: ".7fr", num: true, render: (x) => <b>{places(s, x.id).available}</b> },
            ]}
          />
        </Card>
        <Card title="At a glance">
          <Facts cols={1} items={[
            ["Manager", <RecordLink id={c.managerId} />],
            ["Rooms", c.room],
            ["Schools collected from", c.schools.join(", ")],
            ["Open enquiries", open + " new or contacted"],
            ["Waiting list", waiting + " families"],
          ]} />
        </Card>
      </div>

      <SectionHead title="Rota this week" meta={"Mon " + fmtDate(WEEK[0]) + " to Fri " + fmtDate(WEEK[4])} />
      <Card pad={false}>
        <div className="cc-rota" style={{ ["--n" as string]: String(WEEK.length) }}>
          <div className="cc-rota-row is-head">
            <span>Staff</span>
            {WEEK.map((d) => <span key={d} className={cls(d === DEMO_DATE && "is-today")}>{dayOf(d)} {fmtDate(d).split(" ")[0]}</span>)}
          </div>
          {rotaStaff.map((eid) => (
            <div key={eid} className="cc-rota-row">
              <span><RecordLink id={eid} muted /></span>
              {WEEK.map((d) => {
                const sh = s.shifts.find((x) => x.empId === eid && x.date === d && x.centreId === id && x.start >= "12:00");
                return (
                  <span key={d} className={cls("cc-shift", !sh && "is-off", sh?.status === "absent" && "is-absent", sh?.status === "cover" && "is-cover", d === DEMO_DATE && "is-today")}>
                    {sh ? (sh.status === "absent" ? "Absent" : sh.start + " to " + sh.end) : "Off"}
                  </span>
                );
              })}
            </div>
          ))}
          <div className="cc-rota-row is-foot">
            <span>Children expected</span>
            {WEEK.map((d) => <span key={d} className="sk-num">{expectedOn(s, id, d).length}</span>)}
          </div>
        </div>
      </Card>

      <div className="sk-grid is-2" style={{ marginTop: 14 }}>
        <Card title="Collection groups" meta="Walks and handovers each school day">
          <div className="sk-list">
            {groups.map((g) => (
              <div key={g.id} className="sk-item">
                <div className="sk-item-main">
                  <div className="sk-item-title">{g.school}, {g.time}</div>
                  <div className="sk-item-sub">{g.childIds.length} children · {g.walk} · {g.staffIds.map((x) => s.employees.find((e) => e.id === x)?.first).join(" and ")}</div>
                </div>
                <Btn size="sm" variant="ghost" onClick={() => goTab("Childcare", "collections")}>Open</Btn>
              </div>
            ))}
            {!groups.length && <p className="sk-muted">No collection groups today.</p>}
          </div>
        </Card>
        <Card title="Starting soon" meta="Children whose first day is coming up">
          <div className="sk-list">
            {start.map((e) => (
              <div key={e.id} className="sk-item">
                <div className="sk-item-main">
                  <div className="sk-item-title"><RecordLink id={e.childId} /></div>
                  <div className="sk-item-sub">First day {fmtDate(e.start, true)} · {e.days.join(", ")}</div>
                </div>
                <Chip tone="accent">Starting</Chip>
              </div>
            ))}
            {!start.length && <p className="sk-muted">No starters booked for this centre.</p>}
          </div>
        </Card>
      </div>
    </div>
  );
}
