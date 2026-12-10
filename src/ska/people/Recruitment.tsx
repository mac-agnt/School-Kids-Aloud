/* People › Recruitment: a small pipeline for relief and practitioner roles.
   Pulse tracks steps and reminders. People make every suitability call, and
   Garda vetting outcomes are recorded by HR, never judged by an agent. */
import { Btn, Card, Chip } from "../../components/ui";
import { usePersist } from "../../components/usePersist";
import { can, useSka } from "../store";
import { cls } from "../ui";
import { logRecruitment } from "./actions";

const STAGES = ["Applied", "Phone screen", "Interview", "References", "Garda vetting", "Offer"] as const;
type Stage = (typeof STAGES)[number] | "Started" | "Not progressing";
type Vet = "Not started" | "Forms sent" | "With the vetting bureau" | "Disclosure received";
interface Cand { id: string; name: string; role: string; area: string; stage: Stage; vet: Vet; note: string; refs: number }

// Fictional candidates for the demonstration.
const SEED: Cand[] = [
  { id: "C-01", name: "Clodagh Reilly", role: "Relief Practitioner, Dublin 15", area: "Clonsilla", stage: "Applied", vet: "Not started", note: "QQI 5, available Mon, Wed, Thu", refs: 0 },
  { id: "C-02", name: "Tariq Hussain", role: "Childcare Practitioner, Pelletstown", area: "Ashtown", stage: "Phone screen", vet: "Not started", note: "QQI 6, two years in a community creche", refs: 0 },
  { id: "C-03", name: "Marek Zieliński", role: "Relief Practitioner, Dublin 15", area: "Blanchardstown", stage: "Interview", vet: "Not started", note: "Interview Thu 17 Dec, 11:00, with Gráinne", refs: 0 },
  { id: "C-04", name: "Saoirse Tobin", role: "Room Leader, Broombridge", area: "Cabra", stage: "References", vet: "Not started", note: "Interviewed 9 Dec. One of two references back", refs: 1 },
  { id: "C-05", name: "Precious Adebayo", role: "Childcare Practitioner, Pelletstown", area: "Finglas", stage: "Garda vetting", vet: "With the vetting bureau", note: "Both references back", refs: 2 },
  { id: "C-06", name: "Ben Kinsella", role: "Relief Practitioner, Dublin 15", area: "Castleknock", stage: "Garda vetting", vet: "Forms sent", note: "Forms sent 11 Dec", refs: 2 },
  { id: "C-07", name: "Aoibheann Gilmartin", role: "Childcare Practitioner, Phoenix Park", area: "Navan Road", stage: "Offer", vet: "Disclosure received", note: "Offer to agree start date in January", refs: 2 },
];
const VETS: Vet[] = ["Not started", "Forms sent", "With the vetting bureau", "Disclosure received"];

export default function Recruitment() {
  const s = useSka();
  const [cands, setCands] = usePersist<Cand[]>("ska.people.recruit", SEED);
  const hr = can("hr", s.role);
  const mayMove = hr || s.role === "manager" || s.role === "executive";

  const patch = (id: string, p: Partial<Cand>, text: string) => {
    setCands((list) => list.map((c) => (c.id === id ? { ...c, ...p } : c)));
    logRecruitment(text, id);
  };
  const next = (c: Cand) => {
    const i = STAGES.indexOf(c.stage as (typeof STAGES)[number]);
    if (c.stage === "Offer") return patch(c.id, { stage: "Started" }, c.name + " accepted the offer; start date to agree");
    patch(c.id, { stage: STAGES[i + 1] }, "Moved " + c.name + " to " + STAGES[i + 1].toLowerCase());
  };
  const blocked = (c: Cand) =>
    c.stage === "References" && c.refs < 2 ? "Two references needed"
      : c.stage === "Garda vetting" && c.vet !== "Disclosure received" ? "Waiting on the vetting disclosure"
        : "";

  return (
    <>
      <div className="sk-note" style={{ marginBottom: 16 }}>
        <b>People decide suitability.</b> Pulse keeps the steps in order, chases references and tracks Garda vetting. It does not score, rank or reject candidates, and no one starts before HR records the vetting disclosure.
      </div>
      <div className="pp-pipe">
        {STAGES.map((st) => {
          const list = cands.filter((c) => c.stage === st);
          return (
            <div key={st} className="pp-pipe-col">
              <div className="pp-pipe-h"><b>{st}</b><span className="sk-num">{list.length}</span></div>
              {list.map((c) => {
                const why = blocked(c);
                return (
                  <Card key={c.id} className="pp-cand">
                    <div className="sk-item-title">{c.name}</div>
                    <div className="sk-item-sub">{c.role}</div>
                    <div className="sk-item-sub">{c.note}</div>
                    {c.stage === "References" && <div className="sk-item-sub">References back: {c.refs} of 2</div>}
                    {(c.stage === "Garda vetting" || c.vet !== "Not started") && (
                      <div className="pp-vet">
                        {VETS.map((v, i) => <span key={v} className={cls(VETS.indexOf(c.vet) >= i && "is-done")} title={v} />)}
                        <span className="sk-muted">{c.vet}</span>
                      </div>
                    )}
                    <div className="sk-row" style={{ marginTop: 10 }}>
                      {c.stage === "References" && c.refs < 2 && (
                        <Btn size="sm" variant="ghost" disabled={!mayMove} onClick={() => patch(c.id, { refs: c.refs + 1, note: "Reference " + (c.refs + 1) + " received and read by " + (hr ? "HR" : "the manager") }, "Recorded a reference for " + c.name)}>
                          Record reference
                        </Btn>
                      )}
                      {c.stage === "Garda vetting" && c.vet !== "Disclosure received" && (
                        <Btn size="sm" variant="ghost" disabled={!hr} title={hr ? "" : "Only HR records vetting steps"}
                          onClick={() => {
                            const nv = VETS[VETS.indexOf(c.vet) + 1];
                            patch(c.id, { vet: nv }, "HR recorded vetting step for " + c.name + ": " + nv.toLowerCase());
                          }}>
                          {hr ? "Record next vetting step" : "HR records vetting"}
                        </Btn>
                      )}
                      <Btn size="sm" disabled={!mayMove || !!why} title={why} onClick={() => next(c)}>
                        {c.stage === "Offer" ? "Offer accepted" : "Move on"}
                      </Btn>
                      <Btn size="sm" variant="ghost" disabled={!mayMove} onClick={() => patch(c.id, { stage: "Not progressing" }, c.name + " not progressing, decided by " + (hr ? "HR" : "the hiring manager"))}>
                        Not progressing
                      </Btn>
                    </div>
                    {why && <div className="sk-item-sub pp-why">{why}</div>}
                  </Card>
                );
              })}
              {list.length === 0 && <div className="pp-pipe-empty">None</div>}
            </div>
          );
        })}
      </div>
      {cands.some((c) => c.stage === "Started" || c.stage === "Not progressing") && (
        <Card title="Closed" style={{ marginTop: 14 }}>
          <div className="sk-list">
            {cands.filter((c) => c.stage === "Started" || c.stage === "Not progressing").map((c) => (
              <div key={c.id} className="sk-item">
                <div className="sk-item-main"><div className="sk-item-title">{c.name}</div><div className="sk-item-sub">{c.role}</div></div>
                <Chip tone={c.stage === "Started" ? "ok" : "neutral"}>{c.stage === "Started" ? "Offer accepted" : "Not progressing"}</Chip>
                <Btn size="sm" variant="ghost" onClick={() => patch(c.id, { stage: c.stage === "Started" ? "Offer" : "Applied" }, "Reopened " + c.name)}>Reopen</Btn>
              </div>
            ))}
          </div>
        </Card>
      )}
    </>
  );
}
