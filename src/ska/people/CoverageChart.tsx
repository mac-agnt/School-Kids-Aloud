/* Staff in the room against what the configured rule needs, half hour by half
   hour. Bars are staff; the step line is required; short slots turn red. */
import { cls } from "../ui";

type Slot = { t: string; children: number; staff: number; required: number; short: boolean };

export default function CoverageChart({ slots, compact }: { slots: Slot[]; compact?: boolean }) {
  const W = 520, H = compact ? 120 : 168, padL = 26, padB = 30, padT = 18;
  const max = Math.max(4, ...slots.map((x) => Math.max(x.staff, x.required))) + 1;
  const bw = (W - padL) / slots.length;
  const y = (n: number) => padT + (H - padT - padB) * (1 - n / max);
  const step = slots.map((x, i) => `${i === 0 ? "M" : "L"}${padL + i * bw},${y(x.required)} L${padL + (i + 1) * bw},${y(x.required)}`).join(" ");
  return (
    <>
    <svg className={cls("pp-cov", compact && "is-compact")} viewBox={`0 0 ${W} ${H}`} role="img"
      aria-label={"Staff against required: " + slots.map((x) => x.t + " " + x.staff + " of " + x.required).join(", ")}>
      {Array.from({ length: max }, (_, n) => n).filter((n) => n > 0).map((n) => (
        <g key={n}>
          <line x1={padL} x2={W} y1={y(n)} y2={y(n)} className="pp-cov-grid" />
          <text x={padL - 8} y={y(n) + 3.5} className="pp-cov-ax" textAnchor="end">{n}</text>
        </g>
      ))}
      {slots.map((x, i) => {
        const h = y(0) - y(x.staff);
        return (
          <g key={x.t} className={cls("pp-cov-slot", x.short && "is-short")} style={{ ["--i" as string]: String(i) }}>
            <rect x={padL + i * bw + bw * 0.22} y={y(x.staff)} width={bw * 0.56} height={Math.max(h, 0)} rx={4} className="pp-cov-bar" />
            {!compact && x.children > 0 && <text x={padL + i * bw + bw / 2} y={padT - 6} className="pp-cov-kids" textAnchor="middle">{x.children}</text>}
            {(i % 2 === 0 || !compact) && <text x={padL + i * bw + bw / 2} y={H - 10} className="pp-cov-ax" textAnchor="middle">{x.t}</text>}
          </g>
        );
      })}
      <path d={step} className="pp-cov-req" />
    </svg>
    {!compact && (
      <div className="pp-cov-legend">
        <span><i className="is-bar" /> Staff in the room</span>
        <span><i className="is-req" /> Required by the configured rule</span>
        <span><i className="is-short" /> Below the rule</span>
        <span className="sk-muted">Figures above the bars are children present</span>
      </div>
    )}
    </>
  );
}
