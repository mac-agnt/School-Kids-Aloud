/* People: team, rotas, leave, timesheets, training and recruitment for all
   five centres. Story 4 (Castleknock cover) runs on the Rotas tab. */
import { Btn, PageHead } from "../../components/ui";
import { skaModule } from "../modules";
import { goTab } from "../bridge";
import { staffingExceptions, trainingFlags } from "../derive";
import { useSka } from "../store";
import { CentreSwitcher, ModuleTabs } from "../ui";
import Team from "../people/Team";
import Rotas from "../people/Rotas";
import Leave from "../people/Leave";
import Timesheets from "../people/Timesheets";
import Training from "../people/Training";
import Recruitment from "../people/Recruitment";
import { ROTA_WEEK } from "../people/shared";
import "../people/people.css";

const SUB: Record<string, string> = {
  team: "Everyone on the books across the five centres and head office.",
  rotas: "This week by centre and day, against the configured staffing rule.",
  leave: "Requests to decide, checked against the rota, camps and other leave.",
  timesheets: "Recorded hours for the week of 14 December against the rota.",
  training: "Vetting, mandatory training and policy reading, with what falls due next.",
  recruitment: "Open roles and where each candidate is. People make every decision.",
};

export default function People({ tab }: { tab: string }) {
  const s = useSka();
  const mod = skaModule("People")!;
  const t = mod.tabs.some(([id]) => id === tab) ? tab : "team";
  const inScope = (c: string) => s.centre === "all" || c === s.centre;
  const staff = s.employees.filter((e) => inScope(e.centreId)).length;
  const gaps = staffingExceptions(s, ROTA_WEEK).filter((g) => inScope(g.centreId)).length;
  const leave = s.leave.filter((l) => l.status === "pending" && inScope(s.employees.find((e) => e.id === l.empId)?.centreId || "")).length;
  const due = new Set(trainingFlags(s).filter((f) => inScope(s.employees.find((e) => e.id === f.empId)?.centreId || "")).map((f) => f.empId)).size;
  const meta = staff + " staff, " + (gaps ? gaps + (gaps === 1 ? " staffing gap" : " staffing gaps") + " this week" : "no staffing gaps this week") + ", " + leave + " leave " + (leave === 1 ? "request" : "requests") + " waiting, " + due + " with training due";

  return (
    <div className="sk-page pp-page">
      <PageHead title="People" sub={meta}
        actions={gaps > 0 && t !== "rotas" ? <Btn variant="primary" onClick={() => goTab("People", "rotas")}>Review cover</Btn> : undefined}>
        <CentreSwitcher />
      </PageHead>
      <ModuleTabs tabs={mod.tabs} value={t} onPick={(id) => goTab("People", id)} />
      <p className="sk-muted pp-tabsub">{SUB[t]}</p>
      {t === "team" && <Team />}
      {t === "rotas" && <Rotas />}
      {t === "leave" && <Leave />}
      {t === "timesheets" && <Timesheets />}
      {t === "training" && <Training />}
      {t === "recruitment" && <Recruitment />}
    </div>
  );
}
