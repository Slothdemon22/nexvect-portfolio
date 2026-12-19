'use client';

/* The mini scene that opens under an active row: one small, specific moment
   from that industry, drawn as a strip about 64px tall. Driven by the row's
   clock (`t`, seconds since the scene started, 150 ms after the row opened).
   Colours from the theme variables. Sample data. Decorative: aria-hidden. */

import { clamp, easeOut, seg } from './clock';

const BLUE = 'var(--twin-blue)';
const RED = 'var(--twin-red)';
const INK = 'var(--c-ink)';
const MUTE = 'var(--c-mute)';
const LINE = 'color-mix(in srgb, var(--c-ink) 38%, transparent)';
const mono = { fontFamily: 'var(--font-mono)', fontSize: 9.5 } as const;

const W = 360;
const H = 64;

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block h-[4.8rem] w-full max-w-[36rem]" aria-hidden preserveAspectRatio="xMinYMid meet">
      {children}
    </svg>
  );
}

/** Cold chain: Vaccine fridge 2 drifts up and touches its 8.0°C limit; a red marker drops and the alert goes out. */
export function ColdScene({ t }: { t: number }) {
  const limitY = 22;
  const x0 = 6;
  const x1 = 220;
  const draw = seg(t, 0.1, 1.3);
  // the reading: flat, then a climb that meets the limit at the end
  const yAt = (q: number) => 50 - 2 * Math.sin(q * 9) - 28 * Math.pow(clamp((q - 0.45) / 0.55), 1.8);
  const n = 48;
  const pts: string[] = [];
  for (let i = 0; i <= n * draw; i++) {
    const q = i / n;
    pts.push(`${(x0 + q * (x1 - x0)).toFixed(1)},${yAt(q).toFixed(1)}`);
  }
  const touched = draw >= 1;
  const mk = easeOut(seg(t, 1.3, 1.6));
  const alert = seg(t, 1.45, 1.8);
  return (
    <Frame>
      <text x={0} y={9} {...mono} fill={INK}>
        Vaccine fridge 2
      </text>
      <line x1={0} x2={x1 + 14} y1={limitY} y2={limitY} stroke={RED} strokeWidth={1} strokeDasharray="3 3" opacity={0.8 * seg(t, 0, 0.3)} />
      <text x={x1 + 18} y={limitY + 3} {...mono} fill={RED} opacity={seg(t, 0.1, 0.4)}>
        8.0°C
      </text>
      {pts.length > 1 && <polyline points={pts.join(' ')} fill="none" stroke={touched ? RED : BLUE} strokeWidth={1.4} strokeLinejoin="round" />}
      {mk > 0 && (
        <g transform={`translate(${x1} ${limitY})`}>
          <line x1={0} x2={0} y1={-12 + 12 * (1 - mk)} y2={H - limitY - 6} stroke={RED} strokeWidth={1} opacity={0.5 * mk} />
          <circle r={3.2 * mk} fill={RED} />
        </g>
      )}
      <g opacity={alert} transform={`translate(${x1 + 14} ${48 + 4 * (1 - alert)})`}>
        <rect x={0} y={-10} width={108} height={15} rx={3} fill={RED} />
        <text x={6} y={0.5} {...mono} fill="var(--twin-on-accent, #fff)">
          Alert sent · 08:41
        </text>
      </g>
    </Frame>
  );
}

/** Manufacturing: three workers walk to three stations, each gets a PPE tick, then the line reads PPE ok · 3/3. */
export function FactoryScene({ t }: { t: number }) {
  const stations = [64, 150, 236];
  return (
    <Frame>
      <line x1={0} x2={300} y1={54} y2={54} stroke={LINE} strokeWidth={1} />
      {stations.map((x, i) => {
        const on = easeOut(seg(t, i * 0.08, 0.3 + i * 0.08));
        const walk = easeOut(seg(t, 0.2 + i * 0.12, 0.95 + i * 0.12));
        const wx = 8 + (x - 8) * walk;
        const tick = easeOut(seg(t, 1.0 + i * 0.15, 1.25 + i * 0.15));
        return (
          <g key={x}>
            <g opacity={on}>
              <rect x={x - 26} y={20} width={52} height={24} rx={2} fill="var(--c-sheet)" stroke={LINE} />
              <text x={x - 20} y={36} {...mono} fill={MUTE}>
                {['A', 'B', 'C'][i]}
              </text>
            </g>
            <circle cx={wx + 10} cy={48 - (walk < 1 ? Math.abs(Math.sin(walk * 18)) * 1.5 : 0)} r={4} fill={BLUE} opacity={seg(t, 0.15 + i * 0.12, 0.3 + i * 0.12)} />
            {tick > 0 && (
              <g transform={`translate(${x + 14} 11)`} opacity={tick}>
                <circle r={6.5 * tick} fill="var(--twin-ok)" />
                <path d="M-3 0l2 2 4-4.5" stroke="var(--c-sheet)" strokeWidth={1.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            )}
          </g>
        );
      })}
      {(() => {
        const p = easeOut(seg(t, 1.55, 1.85));
        return (
          <g opacity={p} transform={`translate(${284 + 6 * (1 - p)} 36)`}>
            <circle cx={6} cy={-3} r={6.5 * p} fill="var(--twin-ok)" />
            <path d="M3 -3l2 2 4-4.5" stroke="var(--c-sheet)" strokeWidth={1.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <text x={16} y={0} {...mono} fill={INK}>
              PPE ok · 3/3
            </text>
          </g>
        );
      })()}
    </Frame>
  );
}

/** Warehousing: a forklift tag runs down the aisle, a pallet on the far shelf pings, and the located count rolls up to 1,284. */
export function WarehouseScene({ t }: { t: number }) {
  const shelves = (y: number, p: number) =>
    Array.from({ length: 7 }, (_, i) => <rect key={`${y}-${i}`} x={4 + i * 28} y={y} width={26} height={12} fill="var(--c-sheet)" stroke={LINE} opacity={seg(p, i * 0.06, 0.3 + i * 0.06)} />);
  const shelfP = seg(t, 0, 0.6);
  const run = easeOut(seg(t, 0.35, 1.5));
  const fx = 8 + run * 158;
  const ping = Math.max(0, t - 1.3);
  const count = Math.round(1200 + 84 * easeOut(seg(t, 1.4, 1.9)));
  const label = seg(t, 1.35, 1.6);
  return (
    <Frame>
      {shelves(8, shelfP)}
      {shelves(44, shelfP)}
      {/* breadcrumb trail */}
      {Array.from({ length: 6 }, (_, i) => {
        const bx = fx - 10 - i * 9;
        return bx > 8 ? <rect key={i} x={bx} y={31} width={3} height={3} fill={BLUE} opacity={0.4 - i * 0.06} /> : null;
      })}
      <g transform={`translate(${fx} 32.5)`} opacity={seg(t, 0.3, 0.45)}>
        <rect x={-6} y={-6} width={12} height={12} rx={1.5} fill="var(--c-sheet)" stroke={BLUE} strokeWidth={1.5} />
        <text x={10} y={3} {...mono} fill={BLUE}>
          F-07
        </text>
      </g>
      {t > 1.3 && (
        <g transform="translate(185 50)">
          <rect x={-11} y={-4} width={22} height={8} fill={RED} opacity={0.85} />
          {[0, 0.6].map((o) => {
            const p = ((ping + o) % 1.2) / 1.2;
            return <circle key={o} r={6 + 16 * p} fill="none" stroke={RED} strokeWidth={1} opacity={0.7 * (1 - p)} />;
          })}
        </g>
      )}
      <g opacity={label} transform={`translate(228 ${36 + 4 * (1 - label)})`}>
        <text x={0} y={0} {...mono} fill={INK}>
          Pallets located · <tspan fontWeight={600}>{count.toLocaleString('en-US')}</tspan>
        </text>
      </g>
    </Frame>
  );
}

export const INDUSTRY_SCENES = { cold: ColdScene, factory: FactoryScene, warehouse: WarehouseScene } as const;
/** When each scene has finished playing (seconds from its start). */
export const SCENE_END = { cold: 1.8, factory: 1.85, warehouse: 1.9 } as const;
