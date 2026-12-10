/* Small, quiet charts for the School Kids Aloud dashboards. Plain SVG and CSS,
   theme tokens only; each dashboard sets --dash to its own colour. */
import type { ReactNode } from "react";
import "./dash.css";
import { DEMO_DATE, addDays } from "../../seed";
import type { SkaState } from "../../store";

/** A line with a soft area beneath, last point marked. */
export function Spark({ values, w = 120, h = 34, area = true }: { values: number[]; w?: number; h?: number; area?: boolean }) {
  if (!values.length) return null;
  const max = Math.max(...values, 1), min = Math.min(...values, 0);
  const span = max - min || 1;
  const pts = values.map((v, i) => [(i / Math.max(values.length - 1, 1)) * (w - 4) + 2, h - 3 - ((v - min) / span) * (h - 8)] as const);
  const d = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
  const last = pts[pts.length - 1];
  return (
    <svg className="dk-spark" width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      {area && <path d={d + ` L${last[0].toFixed(1)} ${h} L${pts[0][0].toFixed(1)} ${h} Z`} className="dk-spark-area" />}
      <path d={d} className="dk-spark-line" />
      <circle cx={last[0]} cy={last[1]} r="2.6" className="dk-spark-dot" />
    </svg>
  );
}

/** A ring showing a share; the number sits in the middle. */
export function Ring({ value, total, size = 64, stroke = 7, label }: { value: number; total: number; size?: number; stroke?: number; label?: ReactNode }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = total ? Math.min(1, value / total) : 0;
  return (
    <div className="dk-ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} className="dk-ring-track" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} className="dk-ring-fill" strokeWidth={stroke}
          strokeDasharray={`${c * pct} ${c}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      </svg>
      <span className="dk-ring-label">{label ?? Math.round(pct * 100) + "%"}</span>
    </div>
  );
}

/** Horizontal bars, one row per item; values share one scale. */
export function Bars({ items, max, fmt = (n) => String(n) }: { items: { label: ReactNode; value: number; note?: ReactNode; tone?: "warn" | "bad" | "muted" }[]; max?: number; fmt?: (n: number) => string }) {
  const top = max ?? Math.max(1, ...items.map((i) => i.value));
  return (
    <div className="dk-bars">
      {items.map((it, i) => (
        <div key={i} className={"dk-bar" + (it.tone ? " is-" + it.tone : "")} style={{ ["--i" as string]: i }}>
          <span className="dk-bar-label">{it.label}</span>
          <span className="dk-bar-track"><span className="dk-bar-fill" style={{ transform: `scaleX(${Math.max(0.015, it.value / top)})` }} /></span>
          <span className="dk-bar-val">{fmt(it.value)}</span>
          {it.note && <span className="dk-bar-note">{it.note}</span>}
        </div>
      ))}
    </div>
  );
}

/** Vertical columns with labels underneath. */
export function Columns({ items, h = 120, fmt = (n) => String(n) }: { items: { label: string; value: number; tone?: "warn" | "muted" }[]; h?: number; fmt?: (n: number) => string }) {
  const top = Math.max(1, ...items.map((i) => i.value));
  return (
    <div className="dk-cols" style={{ height: h + 36 }}>
      {items.map((it, i) => (
        <div key={i} className={"dk-col" + (it.tone ? " is-" + it.tone : "")} style={{ ["--i" as string]: i }}>
          <span className="dk-col-val">{fmt(it.value)}</span>
          <span className="dk-col-bar" style={{ height: h, ["--s" as string]: String(Math.max(0.02, it.value / top)) }} />
          <span className="dk-col-label">{it.label}</span>
        </div>
      ))}
    </div>
  );
}

/** One dot per required adult: filled when someone is rostered, hollow when short. */
export function Dots({ have, need }: { have: number; need: number }) {
  const n = Math.max(have, need);
  return (
    <span className="dk-dots" aria-label={`${have} staff of ${need} needed`}>
      {Array.from({ length: n }).map((_, i) => (
        <span key={i} className={i < have ? (i < need ? "is-on" : "is-extra") : "is-gap"} />
      ))}
    </span>
  );
}

/** Big number with a label and a note line. */
export function Figure({ label, value, note, tone }: { label: ReactNode; value: ReactNode; note?: ReactNode; tone?: "warn" | "bad" | "ok" }) {
  return (
    <div className={"dk-figure" + (tone ? " is-" + tone : "")}>
      <span className="dk-figure-label">{label}</span>
      <span className="dk-figure-value">{value}</span>
      {note && <span className="dk-figure-note">{note}</span>}
    </div>
  );
}

/** Enquiries received in each of the last n months (from the records' created dates). */
export function enquiriesByMonth(s: SkaState, n = 6) {
  const out: { label: string; value: number }[] = [];
  const base = new Date(DEMO_DATE + "T12:00:00Z");
  for (let k = n - 1; k >= 0; k--) {
    const d = new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth() - k, 1));
    const key = d.toISOString().slice(0, 7);
    out.push({ label: d.toLocaleDateString("en-IE", { month: "short", timeZone: "UTC" }), value: s.applications.filter((a) => a.created.slice(0, 7) === key).length });
  }
  return out;
}
/** Enquiries per week for the last n weeks, newest last. */
export function enquiriesByWeek(s: SkaState, n = 8) {
  const out: number[] = [];
  for (let k = n - 1; k >= 0; k--) {
    const to = addDays(DEMO_DATE, -7 * k), from = addDays(to, -6);
    out.push(s.applications.filter((a) => a.created.slice(0, 10) >= from && a.created.slice(0, 10) <= to).length);
  }
  return out;
}
export const median = (xs: number[]) => {
  if (!xs.length) return 0;
  const a = xs.slice().sort((x, y) => x - y);
  const m = Math.floor(a.length / 2);
  return a.length % 2 ? a[m] : Math.round((a[m - 1] + a[m]) / 2);
};
export const plural = (n: number, one: string, many = one + "s") => n + " " + (n === 1 ? one : many);
