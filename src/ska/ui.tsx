/* Shared pieces for the School Kids Aloud screens. Built on the Pulse
   primitives (components/ui.tsx); styles in ska.css, theme tokens only. */
import { useEffect, useMemo, useState, type ReactNode } from "react";
import "./ska.css";
import { Btn, Chip, Seg, type Tone } from "../components/ui";
import { CENTRES } from "./seed";
import { can, logAccess, setCentre, useSka, useToasts, type Access } from "./store";
import { openRecord } from "./bridge";
import { childName, familyLabel, app as appOf, emp } from "./derive";
import type { CentreId, Application } from "./types";

export const cls = (...a: (string | false | null | undefined)[]) => a.filter(Boolean).join(" ");

/* ── links to records ──────────────────────────────────────────────────── */
/** A record reference that opens the shared record drawer. Ids: FAM-*, CH-*, ENQ-*, e-*. */
export function RecordLink({ id, tab, children, muted }: { id: string; tab?: string; children?: ReactNode; muted?: boolean }) {
  const s = useSka();
  const label = children ?? recordLabel(s, id);
  return (
    <button type="button" className={cls("sk-link", muted && "is-muted")} onClick={(e) => { e.stopPropagation(); openRecord(id, tab); }}>
      {label}
    </button>
  );
}
export function recordLabel(s: ReturnType<typeof useSka>, id: string): string {
  if (id.startsWith("FAM-")) return familyLabel(s, id);
  if (id.startsWith("CH-")) return childName(s, id);
  if (id.startsWith("ENQ-")) {
    const a = appOf(s, id);
    return a ? id + " · " + childName(s, a.childId) : id;
  }
  if (id.startsWith("e-")) { const e = emp(s, id); return e ? e.first + " " + e.last : id; }
  return id;
}

/* ── centre filter ─────────────────────────────────────────────────────── */
export const CENTRE_SHORT: Record<string, string> = {
  broombridge: "Broombridge", pelletstown: "Pelletstown", castleknock: "Castleknock", phoenix: "Phoenix Park", luttrellstown: "Luttrellstown",
};
export function CentreSwitcher({ size = "sm" }: { size?: "sm" | "md" }) {
  const s = useSka();
  const items = [{ id: "all", label: "All centres" }, ...CENTRES.map((c) => ({ id: c.id, label: CENTRE_SHORT[c.id] }))];
  return <Seg size={size} label="Centre" items={items} value={s.centre} onPick={(id) => setCentre(id as CentreId | "all")} />;
}
/** Filter helper: true when the row's centre passes the global centre filter. */
export const inCentre = (filter: string, centreId?: string) => filter === "all" || !centreId || centreId === filter;

/* ── restricted fields ─────────────────────────────────────────────────── */
const LOCK = "M7 11V8a5 5 0 0 1 10 0v3 M6 11h12v9H6z";
export function Lock({ size = 12 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={LOCK} />
    </svg>
  );
}
const ACCESS_LABEL: Record<Access, string> = {
  medical: "Medical", safeguarding: "Safeguarding", finance: "Financial", hr: "HR", admissions: "Admissions",
  marketing: "Marketing", settings: "Settings", workforce: "Workforce",
};
/** Shows a restricted value to roles allowed to see it, and a locked placeholder to everyone else.
 *  The first reveal per mount writes an access entry to the audit log (quiet lists pass audit={false}). */
export function Restricted({ what, refId, children, inline, audit = true }: { what: Access; refId: string; children: ReactNode; inline?: boolean; audit?: boolean }) {
  const s = useSka();
  const allowed = can(what, s.role);
  useEffect(() => {
    if (allowed && audit) logAccess(what, refId, "Viewed " + ACCESS_LABEL[what].toLowerCase() + " detail");
  }, [allowed, audit, what, refId]);
  if (!allowed) {
    return (
      <span className={cls("sk-restricted", inline && "is-inline")} title={ACCESS_LABEL[what] + " data is limited to named roles"}>
        <Lock /> {ACCESS_LABEL[what]} detail restricted
      </span>
    );
  }
  return <span className={cls("sk-allowed", inline && "is-inline")}>{children}</span>;
}
export function RestrictedTag({ what }: { what: Access }) {
  return (
    <span className="sk-tag is-lock">
      <Lock size={10} /> {ACCESS_LABEL[what]}
    </span>
  );
}

/* ── stage and status chips ────────────────────────────────────────────── */
const STAGE: Record<Application["stage"], [string, Tone]> = {
  new: ["New", "accent"], contacted: ["Contacted", "info"], waitlist: ["Waiting list", "neutral"], offered: ["Offer out", "warn"], accepted: ["Accepted", "ok"],
  registration: ["Registration", "info"], enrolled: ["Enrolled", "ok"], declined: ["Declined", "neutral"], withdrawn: ["Withdrawn", "neutral"],
};
export function StageChip({ stage }: { stage: Application["stage"] }) {
  const [l, t] = STAGE[stage] || [stage, "neutral"];
  return <Chip tone={t}>{l}</Chip>;
}
export const stageLabel = (stage: Application["stage"]) => (STAGE[stage] || [stage])[0];

/** "Simulated" marker for anything that would be a live connection in production. */
export function Simulated({ children = "Simulated" }: { children?: ReactNode }) {
  return <span className="sk-tag is-sim">{children}</span>;
}

/* ── facts ─────────────────────────────────────────────────────────────── */
export function Facts({ items, cols = 2 }: { items: [ReactNode, ReactNode][]; cols?: number }) {
  return (
    <dl className="sk-facts" style={{ ["--cols" as string]: String(cols) }}>
      {items.map(([k, v], i) => (
        <div key={i}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

/* ── sortable table ────────────────────────────────────────────────────── */
export interface Col<T> {
  key: string;
  label: ReactNode;
  width?: string;
  num?: boolean;
  end?: boolean;
  sort?: (r: T) => string | number;
  render: (r: T) => ReactNode;
}
export function Table<T>({ cols, rows, rowKey, onRow, empty, initialSort, max }: {
  cols: Col<T>[];
  rows: T[];
  rowKey: (r: T) => string;
  onRow?: (r: T) => void;
  empty?: ReactNode;
  initialSort?: { key: string; dir: 1 | -1 };
  max?: number;
}) {
  const [sort, setSort] = useState<{ key: string; dir: 1 | -1 } | null>(initialSort || null);
  const [more, setMore] = useState(false);
  const sorted = useMemo(() => {
    if (!sort) return rows;
    const c = cols.find((x) => x.key === sort.key);
    if (!c?.sort) return rows;
    const f = c.sort;
    return rows.slice().sort((a, b) => {
      const x = f(a), y = f(b);
      return (x < y ? -1 : x > y ? 1 : 0) * sort.dir;
    });
  }, [rows, sort, cols]);
  const shown = max && !more ? sorted.slice(0, max) : sorted;
  const tpl = cols.map((c) => c.width || "1fr").join(" ");
  return (
    <div className="ui-table sk-table" style={{ ["--cols" as string]: tpl }}>
      <div className="ui-tr is-head" role="row">
        {cols.map((c) => (
          <div key={c.key} className={cls("ui-td", c.num && "is-num", c.end && "is-end")} role="columnheader">
            {c.sort ? (
              <button type="button" className={cls("sk-sort", sort?.key === c.key && "is-on")}
                onClick={() => setSort((p) => (p && p.key === c.key ? { key: c.key, dir: (p.dir * -1) as 1 | -1 } : { key: c.key, dir: 1 }))}>
                {c.label}
                <span aria-hidden="true">{sort?.key === c.key ? (sort.dir === 1 ? "↑" : "↓") : ""}</span>
              </button>
            ) : c.label}
          </div>
        ))}
      </div>
      {shown.length === 0 && <div className="sk-table-empty">{empty || "Nothing matches these filters."}</div>}
      {shown.map((r) => (
        <div key={rowKey(r)} className={cls("ui-tr", onRow && "is-click")} role="row" onClick={onRow ? () => onRow(r) : undefined}>
          {cols.map((c) => (
            <div key={c.key} className={cls("ui-td", c.num && "is-num", c.end && "is-end")}>{c.render(r)}</div>
          ))}
        </div>
      ))}
      {max && sorted.length > max && (
        <div className="sk-table-more">
          <Btn size="sm" variant="ghost" onClick={() => setMore((m) => !m)}>{more ? "Show fewer" : "Show all " + sorted.length}</Btn>
        </div>
      )}
    </div>
  );
}

/* ── filter row: a search box and chips ────────────────────────────────── */
export function FilterBar({ children }: { children: ReactNode }) {
  return <div className="sk-filters">{children}</div>;
}
export function Pills<T extends string>({ items, value, onPick }: { items: [T, ReactNode][]; value: T; onPick: (v: T) => void }) {
  return (
    <div className="sk-pills" role="tablist">
      {items.map(([id, l]) => (
        <button key={id} type="button" role="tab" aria-selected={value === id} className={cls(value === id && "is-on")} onClick={() => onPick(id)}>
          {l}
        </button>
      ))}
    </div>
  );
}

/* ── module page frame: in-page tabs so phones and keyboard users get them too ── */
export function ModuleTabs({ tabs, value, onPick }: { tabs: [string, string][]; value: string; onPick: (id: string) => void }) {
  return (
    <div className="sk-modtabs" role="tablist">
      {tabs.map(([id, l]) => (
        <button key={id} type="button" role="tab" aria-selected={value === id} className={cls(value === id && "is-on")} onClick={() => onPick(id)}>
          {l}
        </button>
      ))}
    </div>
  );
}

/* ── places bar: confirmed, reserved, available out of capacity ───────── */
export function PlacesBar({ capacity, confirmed, reserved }: { capacity: number; confirmed: number; reserved: number }) {
  const pc = (n: number) => (capacity ? (n / capacity) * 100 : 0) + "%";
  return (
    <div className="sk-places" aria-label={`${confirmed} confirmed, ${reserved} reserved, ${capacity - confirmed - reserved} available of ${capacity}`}>
      <span className="is-conf" style={{ width: pc(confirmed) }} />
      <span className="is-res" style={{ width: pc(reserved) }} />
    </div>
  );
}

/* ── form bits ─────────────────────────────────────────────────────────── */
export function Field({ label, hint, children, error }: { label: ReactNode; hint?: ReactNode; children: ReactNode; error?: ReactNode }) {
  return (
    <label className="sk-field">
      <span className="sk-field-label">{label}</span>
      {children}
      {hint && !error && <span className="sk-field-hint">{hint}</span>}
      {error && <span className="sk-field-err">{error}</span>}
    </label>
  );
}

/* ── steps (a horizontal progress row of named stages) ────────────────── */
export function Steps({ steps, at }: { steps: string[]; at: number }) {
  return (
    <ol className="sk-steps">
      {steps.map((l, i) => (
        <li key={l} className={cls(i < at && "is-done", i === at && "is-now")}>
          <span className="sk-step-dot" aria-hidden="true" />
          <span>{l}</span>
        </li>
      ))}
    </ol>
  );
}

/* ── toasts host (mounted once by the shell) ───────────────────────────── */
export function Toasts() {
  const list = useToasts();
  return (
    <div className="sk-toasts" aria-live="polite">
      {list.map((t) => (
        <div key={t.id} className={cls("sk-toast", "is-" + (t.tone || "ok"))}>
          <span>{t.text}</span>
          {t.undo && <button type="button" onClick={t.undo}>Undo</button>}
        </div>
      ))}
    </div>
  );
}

/** Person or agent pill used in owner columns. */
export function Who({ name, agent }: { name: string; agent?: boolean }) {
  return <span className={cls("sk-who", agent && "is-agent")}>{name}</span>;
}

export const fmtDay = (iso?: string) => {
  if (!iso) return "";
  const d = new Date(iso.slice(0, 10) + "T12:00:00");
  return d.toLocaleDateString("en-IE", { weekday: "short", day: "numeric", month: "short" });
};
export const fmtShort = (iso?: string) => {
  if (!iso) return "";
  const d = new Date(iso.slice(0, 10) + "T12:00:00");
  return d.toLocaleDateString("en-IE", { day: "numeric", month: "short" });
};
