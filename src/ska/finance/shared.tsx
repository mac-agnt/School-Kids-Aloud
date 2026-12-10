/* Pieces shared by Finance and the Commercial dashboard. */
import type { ReactNode } from "react";
import { can, useSka } from "../store";
import { eur } from "../derive";
import { Lock, cls } from "../ui";
import "./finance.css";

/** A money figure: shown to Finance and the Executive, locked for everyone else. */
export function Money({ v, signed, tone }: { v: number; signed?: boolean; tone?: "ok" | "bad" | "warn" }) {
  const s = useSka();
  if (!can("finance", s.role)) {
    return (
      <span className="fi-locked" title="Financial detail is limited to Finance and the Executive">
        <Lock size={10} /> Restricted
      </span>
    );
  }
  return <span className={cls("fi-money", tone && "is-" + tone)}>{signed && v > 0 ? "+" : ""}{eur(v)}</span>;
}

export function Figure({ label, value, note, tone }: { label: ReactNode; value: ReactNode; note?: ReactNode; tone?: "ok" | "bad" | "warn" }) {
  return (
    <div className={cls("fi-fig", tone && "is-" + tone)}>
      <span className="fi-fig-label">{label}</span>
      <b className="fi-fig-value">{value}</b>
      {note && <span className="fi-fig-note">{note}</span>}
    </div>
  );
}

export function DemoRates() {
  return <span className="sk-tag is-prop">Demo rates, not School Kids Aloud's prices</span>;
}

export interface BarDatum {
  label: string;
  parts: { v: number; color: string; name: string }[];
  line?: number;
}
/** Stacked weekly bars with an optional line (for example, collected). Plain SVG. */
export function Bars({ data, height = 180, lineName, money = true }: { data: BarDatum[]; height?: number; lineName?: string; money?: boolean }) {
  const s = useSka();
  const show = !money || can("finance", s.role);
  const max = Math.max(1, ...data.map((d) => Math.max(d.parts.reduce((t, p) => t + p.v, 0), d.line || 0))) * 1.1;
  const W = 640, H = height, pad = 26, bw = (W - pad) / data.length;
  const y = (v: number) => H - 22 - (v / max) * (H - 34);
  const pts = data.map((d, i) => (d.line === undefined ? null : [pad + i * bw + bw / 2, y(d.line)] as const)).filter(Boolean) as (readonly [number, number])[];
  const names = data[0]?.parts.map((p) => [p.name, p.color] as const) || [];
  return (
    <figure className="fi-chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Weekly chart" preserveAspectRatio="none">
        {[0.25, 0.5, 0.75, 1].map((f) => (
          <line key={f} x1={pad} x2={W} y1={y(max * f / 1.1)} y2={y(max * f / 1.1)} className="fi-grid" />
        ))}
        {data.map((d, i) => {
          let acc = 0;
          return (
            <g key={d.label} className="fi-bar" style={{ ["--i" as string]: String(i) }}>
              {d.parts.map((p) => {
                const y0 = y(acc), y1 = y(acc + p.v);
                acc += p.v;
                return <rect key={p.name} x={pad + i * bw + bw * 0.2} width={bw * 0.6} y={y1} height={Math.max(0, y0 - y1)} rx={3} fill={p.color} />;
              })}
              <text x={pad + i * bw + bw / 2} y={H - 6} textAnchor="middle" className="fi-axis">{d.label}</text>
            </g>
          );
        })}
        {pts.length > 1 && <polyline points={pts.map((p) => p.join(",")).join(" ")} className="fi-line" />}
        {pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={3.5} className="fi-dot" />)}
        {show && <text x={pad} y={12} className="fi-axis">{eur(max / 1.1)}</text>}
      </svg>
      <figcaption className="fi-legend">
        {names.map(([n, c]) => <span key={n}><i style={{ background: c }} />{n}</span>)}
        {lineName && <span><i className="is-line" />{lineName}</span>}
      </figcaption>
    </figure>
  );
}

/** A ring split into named shares. */
export function Ring({ parts, size = 132, centre }: { parts: { v: number; color: string; name: string }[]; size?: number; centre?: ReactNode }) {
  const total = parts.reduce((t, p) => t + p.v, 0) || 1;
  const r = 52, c = 2 * Math.PI * r;
  let off = 0;
  return (
    <div className="fi-ring">
      <svg width={size} height={size} viewBox="0 0 132 132" aria-hidden="true">
        <circle cx="66" cy="66" r={r} className="fi-ring-track" />
        {parts.map((p) => {
          const len = (p.v / total) * c;
          const el = <circle key={p.name} cx="66" cy="66" r={r} fill="none" stroke={p.color} strokeWidth="14" strokeDasharray={`${len} ${c - len}`} strokeDashoffset={-off} transform="rotate(-90 66 66)" />;
          off += len;
          return el;
        })}
      </svg>
      {centre && <div className="fi-ring-centre">{centre}</div>}
    </div>
  );
}
