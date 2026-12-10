/* Childcare: centres and places, today's register, school collections, camps,
   daily care and compliance. Every tab reads the same shared records. */
import { Btn, PageHead } from "../../components/ui";
import { CENTRES, COLLECTION_GROUPS, DEMO_DATE } from "../seed";
import { nowTime, useSka } from "../store";
import { groupPlaces, staffingExceptions } from "../derive";
import { goTab, openPreview } from "../bridge";
import { skaModule } from "../modules";
import { CentreSwitcher, ModuleTabs } from "../ui";
import Centres from "../childcare/Centres";
import Attendance from "../childcare/Attendance";
import Collections from "../childcare/Collections";
import Camps from "../childcare/Camps";
import DailyCare from "../childcare/DailyCare";
import Compliance from "../childcare/Compliance";
import { todayRows } from "../childcare/shared";
import "../childcare/childcare.css";

const TITLES: Record<string, string> = {
  centres: "Centres", attendance: "Attendance", collections: "School collections", camps: "Camps", dailycare: "Daily care", compliance: "Compliance",
};

export default function Childcare({ tab }: { tab: string }) {
  const s = useSka();
  const mod = skaModule("Childcare")!;
  const t = TITLES[tab] ? tab : "centres";
  const p = groupPlaces(s);
  const rows = todayRows(s, s.centre);
  const inNow = rows.filter((r) => r.att.state === "in").length;
  const toCollect = s.collections.filter((c) => c.date === DEMO_DATE && c.state === "expected" && COLLECTION_GROUPS.some((g) => g.id === c.groupId && (s.centre === "all" || g.centreId === s.centre))).length;
  const alerts = staffingExceptions(s, ["2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18"]).length;
  const meta: Record<string, string> = {
    centres: CENTRES.length + " centres · " + p.confirmed + " of " + p.capacity + " afterschool places confirmed · " + p.available + " available",
    attendance: inNow + " children in at " + nowTime(s) + " · " + rows.filter((r) => r.att.state === "expected").length + " still expected",
    collections: COLLECTION_GROUPS.length + " collection groups today · " + toCollect + " children still to collect",
    camps: "Christmas, mid-term, Easter and eight summer weeks",
    dailycare: "Hot meal at 14:00 · tea at 16:30 · " + s.incidents.filter((i) => i.status === "open").length + " incidents open",
    compliance: alerts + " staffing alert" + (alerts === 1 ? "" : "s") + " this week · policies · training",
  };
  return (
    <div className="sk-page cc-page">
      <PageHead
        title={TITLES[t]}
        sub={meta[t]}
        actions={<Btn variant="solid" onClick={() => openPreview("staff")}>Staff mobile</Btn>}
      />
      <div className="cc-bar">
        <ModuleTabs tabs={mod.tabs} value={t} onPick={(x) => goTab("Childcare", x)} />
        <CentreSwitcher />
      </div>
      {t === "centres" && <Centres />}
      {t === "attendance" && <Attendance />}
      {t === "collections" && <Collections />}
      {t === "camps" && <Camps />}
      {t === "dailycare" && <DailyCare />}
      {t === "compliance" && <Compliance />}
    </div>
  );
}
