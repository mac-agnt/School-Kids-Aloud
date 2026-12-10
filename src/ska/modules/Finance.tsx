/* Finance: family accounts, fees, funding and what is outstanding. Balances
   and fee detail are restricted to Finance and the Executive. */
import { useEffect } from "react";
import { PageHead } from "../../components/ui";
import { skaModule } from "../modules";
import { goTab } from "../bridge";
import { can, logAccess, useSka } from "../store";
import { ModuleTabs, Lock } from "../ui";
import { overdueAccounts, accountFamilies } from "../finance/money";
import Overview from "../finance/Overview";
import Accounts from "../finance/Accounts";
import Fees from "../finance/Fees";
import Funding from "../finance/Funding";
import Outstanding from "../finance/Outstanding";
import "../finance/finance.css";

export default function Finance({ tab }: { tab: string }) {
  const s = useSka();
  const tabs = skaModule("Finance")!.tabs;
  const t = tabs.some(([id]) => id === tab) ? tab : "overview";
  const allowed = can("finance", s.role);
  useEffect(() => {
    if (allowed) logAccess("finance", "finance:" + t, "Opened Finance, " + t);
  }, [allowed, t]);
  const od = overdueAccounts(s).length;
  const meta = accountFamilies(s).length + " family accounts · " + od + " overdue · " + s.funding.length + " funding records";
  return (
    <div className="sk-page">
      <PageHead title="Finance" sub={meta} />
      <ModuleTabs tabs={tabs} value={t} onPick={(id) => goTab("Finance", id)} />
      {!allowed && (
        <div className="sk-note is-warn" style={{ marginBottom: 16, display: "flex", gap: 8, alignItems: "center" }}>
          <Lock /> Balances, payments and fee detail are limited to Finance and the Executive. You can see the shape of this page, not the figures.
        </div>
      )}
      {t === "overview" && <Overview />}
      {t === "accounts" && <Accounts />}
      {t === "fees" && <Fees />}
      {t === "funding" && <Funding />}
      {t === "outstanding" && <Outstanding />}
    </div>
  );
}
