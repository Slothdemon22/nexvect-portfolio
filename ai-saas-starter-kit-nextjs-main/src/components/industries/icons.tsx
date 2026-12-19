'use client';

/* The three industry icons. At rest they are the site's line pictograms; when
   their row is active they act out what the industry is about. Driven by the
   row's clock (`t`, seconds since the row opened; 0 at rest), so a reduced-
   motion visitor gets the final pose and nothing loops. All decorative. */

import { clamp, easeOut, seg } from './clock';

const BLUE = 'var(--twin-blue)';
const RED = 'var(--twin-red)';

/** Stroke drawn in by `p` (0 to 1), using pathLength 1. */
const draw = (p: number) => ({ pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - p });

/** Snowflake: its strokes draw in again, a frost ring spreads, and a thermometer drops from 4° to 2°. */
export function ColdIcon({ t, active }: { t: number; active: boolean }) {
  const arms = ['M32 6v52', 'M9.5 19l45 26', 'M9.5 45l45-26'];
  const tips = ['M25 10l7 7 7-7', 'M25 54l7-7 7 7', 'M10 28l10-2-3-10', 'M54 36l-10 2 3 10', 'M10 36l10 2-3 10', 'M54 28l-10-2 3-10'];
  const ring = seg(t, 0.25, 1.1);
  const thermo = seg(t, 0.35, 0.65);
  const drop = easeOut(seg(t, 0.7, 1.5));
  const shift = active ? -7 * easeOut(seg(t, 0, 0.4)) : 0;
  return (
    <svg viewBox="0 0 64 64" className="size-full" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden>
      <g transform={`translate(${shift} 0)`}>
        {active && ring > 0 && ring < 1 && <circle cx={32} cy={32} r={14 + 16 * easeOut(ring)} stroke={BLUE} strokeWidth={1} opacity={0.55 * (1 - ring)} />}
        {arms.map((d, i) => (
          <path key={d} d={d} {...(active ? draw(easeOut(seg(t, i * 0.06, 0.32 + i * 0.06))) : {})} />
        ))}
        {tips.map((d, i) => (
          <path key={d} d={d} {...(active ? draw(easeOut(seg(t, 0.18 + i * 0.04, 0.42 + i * 0.04))) : {})} />
        ))}
      </g>
      {active && (
        <g opacity={thermo} stroke={BLUE}>
          <rect x={56} y={16} width={5} height={28} rx={2.5} strokeWidth={1.2} fill="var(--c-sheet)" />
          <circle cx={58.5} cy={47} r={4} strokeWidth={1.2} fill="var(--c-sheet)" />
          <line x1={58.5} y1={47} x2={58.5} y2={28 + 8 * drop} strokeWidth={2.4} strokeLinecap="round" />
          <text x={58.5} y={11} textAnchor="middle" fontSize={8} fill={BLUE} stroke="none" fontFamily="var(--font-mono)">
            {drop >= 0.98 ? '2°' : drop > 0.5 ? '3°' : '4°'}
          </text>
        </g>
      )}
    </svg>
  );
}

/** Factory: the sawtooth roof draws, smoke rings rise from the chimney, dots run along the conveyor. */
export function FactoryIcon({ t, active }: { t: number; active: boolean }) {
  const roof = active ? easeOut(seg(t, 0, 0.6)) : 1;
  const loop = Math.max(0, t - 0.5);
  return (
    <svg viewBox="0 0 64 64" className="size-full" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden>
      <path d="M6 56V30l16 10V30l16 10V30l16 10v16Z" {...(active ? draw(roof) : {})} />
      <path d="M46 34V8h8v30M6 56h52M16 48h6M30 48h6M44 48h6" />
      {active &&
        [0, 0.7].map((o) => {
          const p = ((loop + o) % 1.4) / 1.4;
          if (t < 0.5 + o) return null;
          return <circle key={o} cx={50 + 3 * p} cy={6 - 9 * p} r={1.5 + 3 * p} stroke={BLUE} strokeWidth={1} opacity={0.8 * (1 - p)} />;
        })}
      {active &&
        [0, 1, 2, 3].map((i) => {
          const x = 6 + (((loop * 14 + i * 13) % 52) + 52) % 52;
          return <rect key={i} x={x} y={59} width={3} height={3} fill={BLUE} stroke="none" opacity={clamp(seg(t, 0.3, 0.6))} />;
        })}
    </svg>
  );
}

/** Warehouse: the shelf cells fill one by one, then a tag on one pallet pings. */
export function WarehouseIcon({ t, active }: { t: number; active: boolean }) {
  const cells: [number, number, number, number][] = [];
  const cols = [16, 26, 38, 48];
  const rows = [34, 42, 50, 56];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) cells.push([cols[c], rows[r], cols[c + 1] - cols[c], rows[r + 1] - rows[r]]);
  const ping = Math.max(0, t - 1.0);
  return (
    <svg viewBox="0 0 64 64" className="size-full" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden>
      {active &&
        cells.map(([x, y, w, h], i) => (
          <rect key={i} x={x + 1} y={y + 1} width={w - 2} height={h - 2} fill={i === 4 ? BLUE : 'var(--twin-blue-soft)'} stroke="none" opacity={easeOut(seg(t, 0.1 + i * 0.07, 0.3 + i * 0.07)) * (i === 4 ? 0.9 : 1)} />
        ))}
      <path d="M6 56V24L32 8l26 16v32" />
      <path d="M16 56V34h32v22M16 42h32M16 50h32M26 34v22M38 34v22" />
      {active &&
        t > 1.0 &&
        [0, 0.6].map((o) => {
          const p = ((ping + o) % 1.2) / 1.2;
          return <circle key={o} cx={32} cy={46} r={3 + 12 * p} stroke={RED} strokeWidth={1} opacity={0.7 * (1 - p)} />;
        })}
    </svg>
  );
}

export const INDUSTRY_ICONS = { cold: ColdIcon, factory: FactoryIcon, warehouse: WarehouseIcon } as const;
