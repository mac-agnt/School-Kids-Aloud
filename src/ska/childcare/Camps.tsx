/* Camps: every camp week with places booked against capacity, the bookings
   (newest first, including those made in the parent portal), and the Brennan
   family as the worked example. */
import { useMemo, useState } from "react";
import { Btn, Card, Chip, SearchField, SectionHead, Stat } from "../../components/ui";
import { BRENNAN, CAMPS, DEMO_DATE, centreById, fmtDate } from "../seed";
import { actor, log, toast, update, useSka } from "../store";
import { eur } from "../derive";
import { FilterBar, Pills, PlacesBar, RecordLink, Table, cls } from "../ui";
import type { Camp, CampBooking } from "../types";
import { CentreDot } from "./shared";

type Season = "all" | Camp["season"];
const sourceOf = (b: CampBooking) => (b as CampBooking & { source?: string }).source || b.details?.source || "";

function sendRegister(camp: Camp, n: number) {
  update((d) => log(d, { who: actor(d), kind: "team", text: "Shared the " + camp.title + " register (" + n + " children) with " + centreById(camp.centreId)!.name, ref: camp.id, centreId: camp.centreId }));
  toast("Register shared with " + centreById(camp.centreId)!.name);
}
function remindUnpaid(b: CampBooking, title: string) {
  update((d) => log(d, { who: actor(d), kind: "team", text: "Drafted a payment reminder for " + title + " (not sent, waiting in Communications)", ref: b.familyId }));
  toast("Reminder drafted for review in Communications", "info");
}

export default function Camps() {
  const s = useSka();
  const [season, setSeason] = useState<Season>("Christmas");
  const [q, setQ] = useState("");
  const booked = (id: string) => s.campBookings.filter((b) => b.campId === id && b.status !== "waitlist").length;
  const camps = CAMPS.filter((c) => (season === "all" || c.season === season) && (s.centre === "all" || c.centreId === s.centre));
  const titles = Array.from(new Set(camps.map((c) => c.title)));
  const upcoming = CAMPS.filter((c) => c.from >= DEMO_DATE);
  const summer = CAMPS.filter((c) => c.season === "Summer");
  const sumBooked = summer.reduce((t, c) => t + booked(c.id), 0);
  const sumCap = summer.reduce((t, c) => t + c.capacity, 0);

  const bookings = useMemo(() => {
    const ids = new Set(camps.map((c) => c.id));
    const t = q.trim().toLowerCase();
    return s.campBookings
      .filter((b) => ids.has(b.campId))
      .filter((b) => {
        if (!t) return true;
        const c = s.children.find((x) => x.id === b.childId);
        const f = s.families.find((x) => x.id === b.familyId);
        return ((c?.first || "") + " " + (f?.name || "")).toLowerCase().includes(t);
      })
      .slice()
      .sort((a, b) => b.created.localeCompare(a.created) || b.id.localeCompare(a.id, undefined, { numeric: true }));
  }, [s.campBookings, s.children, s.families, camps, q]);

  const brennan = s.campBookings.filter((b) => b.familyId === BRENNAN.id).slice().sort((a, b) => b.created.localeCompare(a.created));

  return (
    <>
      <div className="cc-strip">
        <Stat label="Camps coming up" value={upcoming.length} note="Christmas 2026 to Summer 2027" />
        <Stat label="Christmas camp, 21 to 23 Dec" value={CAMPS.filter((c) => c.season === "Christmas").reduce((t, c) => t + booked(c.id), 0) + " booked"} />
        <Stat label="Summer 2027, eight weeks" value={sumBooked + " of " + sumCap} note="Child-weeks booked across two centres" />
        <Stat label="Booked in the parent portal" value={s.campBookings.filter((b) => sourceOf(b) === "portal").length} />
      </div>

      <div className="sk-row is-between" style={{ marginBottom: 14 }}>
        <Pills<Season> value={season} onPick={setSeason} items={[["Christmas", "Christmas"], ["Mid-term", "Mid-term"], ["Easter", "Easter"], ["Summer", "Summer"], ["Halloween", "Halloween"], ["all", "All camps"]]} />
      </div>

      {season === "Summer" ? (
        <Card title="Summer 2027 by week" meta="Places booked out of 48 per centre each week" pad={false}>
          <div className="cc-weeks">
            <div className="cc-weeks-row is-head">
              <span>Week</span>
              {(["castleknock", "luttrellstown"] as const).filter((c) => s.centre === "all" || s.centre === c).map((c) => <span key={c}><CentreDot id={c} /> {centreById(c)?.name}</span>)}
            </div>
            {Array.from({ length: 8 }, (_, w) => (
              <div key={w} className="cc-weeks-row">
                <span><b>Week {w + 1}</b><small>{fmtDate(summer[w * 2].from)} · {summer[w * 2].theme}</small></span>
                {(["castleknock", "luttrellstown"] as const).filter((c) => s.centre === "all" || s.centre === c).map((c) => {
                  const camp = summer.find((x) => x.centreId === c && x.title.endsWith("week " + (w + 1)))!;
                  const n = booked(camp.id);
                  return (
                    <span key={c} className="cc-week-cell">
                      <PlacesBar capacity={camp.capacity} confirmed={n} reserved={0} />
                      <small className="sk-num">{n} of {camp.capacity}</small>
                    </span>
                  );
                })}
              </div>
            ))}
          </div>
        </Card>
      ) : (
        <div className="cc-camps">
          {titles.map((title) => {
            const list = camps.filter((c) => c.title === title);
            const c0 = list[0];
            return (
              <Card key={title} title={title} meta={fmtDate(c0.from, true) + " to " + fmtDate(c0.to, true) + " · " + c0.theme + " · " + eur(c0.price)}>
                <div className="sk-list">
                  {list.map((c) => {
                    const n = booked(c.id);
                    return (
                      <div key={c.id} className="sk-item">
                        <CentreDot id={c.centreId} />
                        <div className="sk-item-main">
                          <div className="sk-item-title">{centreById(c.centreId)?.name}</div>
                          <PlacesBar capacity={c.capacity} confirmed={n} reserved={0} />
                        </div>
                        <span className="sk-num">{n} of {c.capacity}</span>
                        <Btn size="sm" variant="ghost" onClick={() => sendRegister(c, n)}>Share register</Btn>
                      </div>
                    );
                  })}
                </div>
              </Card>
            );
          })}
          {!titles.length && <p className="sk-muted">No camps for this centre in this season.</p>}
        </div>
      )}

      <div className="sk-grid is-main" style={{ marginTop: 18 }}>
        <div>
          <SectionHead title="Bookings" meta={bookings.length + " in this view, newest first"} />
          <FilterBar>
            <SearchField value={q} onChange={setQ} placeholder="Search child or family" />
          </FilterBar>
          <Card pad={false}>
            <Table<CampBooking>
              rows={bookings}
              rowKey={(b) => b.id}
              max={12}
              cols={[
                { key: "c", label: "Child", width: "1.3fr", render: (b) => <RecordLink id={b.childId} /> },
                { key: "f", label: "Family", width: "1.1fr", render: (b) => <RecordLink id={b.familyId} muted /> },
                { key: "k", label: "Camp", width: "1.6fr", render: (b) => { const c = CAMPS.find((x) => x.id === b.campId)!; return <span className="sk-muted">{c.title.replace("Summer Camp 2027, ", "Summer ")}, {centreById(c.centreId)?.name}</span>; } },
                { key: "d", label: "Booked", width: ".8fr", render: (b) => <span className="sk-muted">{fmtDate(b.created)}</span> },
                { key: "s", label: "", width: "1.4fr", end: true, render: (b) => (
                  <span className="sk-row cc-row-actions">
                    {sourceOf(b) === "portal" && <span className="sk-tag is-prop">Booked in parent portal</span>}
                    {b.status === "waitlist" && <Chip tone="warn">Waiting list</Chip>}
                    {b.paid ? <Chip tone="ok">Paid</Chip> : <Btn size="sm" variant="ghost" onClick={() => remindUnpaid(b, CAMPS.find((x) => x.id === b.campId)!.title)}>Unpaid: remind</Btn>}
                  </span>
                ) },
              ]}
            />
          </Card>
        </div>
        <Card title="The Brennan family" meta="Worked example: bookings made by staff or by the family in the portal">
          <div className="sk-list">
            {brennan.map((b) => {
              const c = CAMPS.find((x) => x.id === b.campId)!;
              return (
                <div key={b.id} className={cls("sk-item", sourceOf(b) === "portal" && "cc-new")}>
                  <div className="sk-item-main">
                    <div className="sk-item-title">{c.title}</div>
                    <div className="sk-item-sub"><RecordLink id={b.childId} /> · {centreById(c.centreId)?.name} · booked {fmtDate(b.created)}</div>
                  </div>
                  {sourceOf(b) === "portal" ? <span className="sk-tag is-prop">Parent portal</span> : <Chip>Staff</Chip>}
                </div>
              );
            })}
          </div>
          <p className="sk-muted" style={{ marginTop: 10 }}>
            Summer weeks the Brennans book in the parent portal appear here and in the weekly counts straight away.
          </p>
        </Card>
      </div>
    </>
  );
}
