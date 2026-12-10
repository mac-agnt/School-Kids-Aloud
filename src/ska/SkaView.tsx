/* Routes the School Kids Aloud pages. PulseLogic sets v.skaView for the
   Operations modules, the SKA Records and Work tabs, and the dashboards. */
import Admissions from "./modules/Admissions";
import Childcare from "./modules/Childcare";
import People from "./modules/People";
import Marketing from "./modules/Marketing";
import Finance from "./modules/Finance";
import RecordsSka from "./modules/RecordsSka";
import WorkAutomations from "./modules/WorkAutomations";
import Overview from "./dash/Overview";
import Executive from "./dash/Executive";
import AdmissionsDash from "./dash/AdmissionsDash";
import Centre from "./dash/Centre";
import Workforce from "./dash/Workforce";
import Commercial from "./dash/Commercial";
import Compliance from "./dash/Compliance";
import "./ska.css";

export type SkaViewModel = { page: string; tab: string };

const DASH: Record<string, (p: { tab: string }) => JSX.Element> = {
  overview: Overview, executive: Executive, admissions: AdmissionsDash, centre: Centre,
  workforce: Workforce, commercial: Commercial, compliance: Compliance,
};

export default function SkaView({ view }: { view: SkaViewModel }) {
  const { page, tab } = view;
  // Keyed by page and tab so each screen enters fresh, like the Pulse pages.
  const k = page + ":" + tab;
  switch (page) {
    case "Admissions": return <Admissions key={k} tab={tab || "overview"} />;
    case "Childcare": return <Childcare key={k} tab={tab || "centres"} />;
    case "People": return <People key={k} tab={tab || "team"} />;
    case "Marketing": return <Marketing key={k} tab={tab || "campaigns"} />;
    case "Finance": return <Finance key={k} tab={tab || "overview"} />;
    case "Records": return <RecordsSka key={k} tab={tab} />;
    case "Work": return <WorkAutomations key={k} tab={tab} />;
    case "Dashboard": {
      const D = DASH[tab] || Overview;
      return <D key={k} tab={tab} />;
    }
    default: return null;
  }
}
