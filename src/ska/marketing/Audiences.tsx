/* Marketing › Audiences: saved segments, counted live from the family records. */
import { useMemo, useState } from "react";
import { Btn, Card } from "../../components/ui";
import { can, useSka } from "../store";
import { RecordLink } from "../ui";
import { consented, segments } from "./perf";
import { draftCampaignFor, exportAudience } from "./actions";

export default function Audiences() {
  const s = useSka();
  const segs = useMemo(() => segments(s), [s]);
  const [open, setOpen] = useState<string | null>(null);
  const mayMarket = can("marketing", s.role);
  const total = s.families.length;
  const withConsent = s.families.filter((f) => f.marketingConsent && !f.suppressed).length;
  return (
    <>
      <div className="sk-note" style={{ marginBottom: 16 }}>
        <b>{withConsent} of {total} families</b> have agreed to hear about camps and places. Every count below is worked out from the family records now, and only families with consent can be sent marketing.
      </div>
      <div className="sk-grid is-3">
        {segs.map((g) => {
          const ok = consented(s, g.families);
          const isOpen = open === g.id;
          return (
            <Card key={g.id} title={g.name} meta={g.rule}>
              <div className="mk-seg">
                <div className="mk-seg-count">
                  <b>{ok.length}</b>
                  <span className="sk-muted">can be contacted, of {g.families.length}</span>
                </div>
                <div className="sk-row" style={{ marginTop: 6 }}>
                  <Btn size="sm" onClick={() => setOpen(isOpen ? null : g.id)}>{isOpen ? "Hide families" : "Show families"}</Btn>
                  <Btn size="sm" variant="ghost" disabled={!mayMarket || !ok.length} onClick={() => draftCampaignFor(g.name, g.rule, g.families)}>Start a campaign</Btn>
                  <Btn size="sm" variant="ghost" disabled={!mayMarket} onClick={() => exportAudience(g.name, ok.length)}>Prepare list</Btn>
                </div>
                {isOpen && (
                  <div className="mk-seg-names">
                    {g.families.map((id) => <RecordLink key={id} id={id} muted={!ok.includes(id)} />)}
                  </div>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </>
  );
}
