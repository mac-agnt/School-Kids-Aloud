/* Marketing: campaigns, audiences, communications, templates and results,
   all reading the same family records as Admissions and Finance. */
import { PageHead } from "../../components/ui";
import { skaModule } from "../modules";
import { goTab } from "../bridge";
import { can, useSka } from "../store";
import { ModuleTabs, Simulated } from "../ui";
import { STORY_ID } from "../marketing/perf";
import Campaigns from "../marketing/Campaigns";
import Audiences from "../marketing/Audiences";
import Comms from "../marketing/Comms";
import Templates from "../marketing/Templates";
import Performance from "../marketing/Performance";
import "../marketing/marketing.css";

const SUB: Record<string, string> = {
  campaigns: "What is going out, who it reaches and what it brought in.",
  audiences: "Saved groups of families, counted from the records as they stand.",
  communications: "Every message to and from families, on the family's record.",
  templates: "The wording behind every message, filled in from the record.",
  performance: "Each campaign from first send to enrolled place.",
};

export default function Marketing({ tab }: { tab: string }) {
  const s = useSka();
  const tabs = skaModule("Marketing")!.tabs;
  const t = tabs.some(([id]) => id === tab) ? tab : "campaigns";
  const story = s.campaigns.find((c) => c.id === STORY_ID);
  const awaiting = !story || story.status === "awaiting" || story.status === "draft";
  const live = s.campaigns.filter((c) => c.status === "live").length;
  const meta =
    t === "campaigns"
      ? live + " live · " + (awaiting ? "1 waiting for approval" : "nothing waiting for approval") + " · " + s.templates.length + " templates"
      : SUB[t];
  return (
    <div className="sk-page">
      <PageHead title="Marketing" sub={meta} actions={<Simulated>Sends are simulated</Simulated>} />
      <ModuleTabs tabs={tabs} value={t} onPick={(id) => goTab("Marketing", id)} />
      {!can("marketing", s.role) && (
        <div className="sk-note" style={{ marginBottom: 16 }}>You are viewing as a role that can read Marketing but not send or approve. Switch to the Executive or Admissions role to act.</div>
      )}
      {t === "campaigns" && <Campaigns />}
      {t === "audiences" && <Audiences />}
      {t === "communications" && <Comms />}
      {t === "templates" && <Templates />}
      {t === "performance" && <Performance />}
    </div>
  );
}
