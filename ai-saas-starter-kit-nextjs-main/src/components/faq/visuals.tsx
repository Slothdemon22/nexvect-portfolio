'use client';

/* The three small drawings that sit under an FAQ answer. Each is driven by
   `t`, seconds since its answer opened (0 while closed; a large number with
   reduced motion, so it shows its final state). Colours from the theme
   variables. Decorative: the answer's text says the same thing. */

import type { FaqVisual } from '@/content/faqs';
import { clamp, easeOut, seg } from '@/components/industries/clock';

const BLUE = 'var(--twin-blue)';
const INK = 'var(--c-ink)';
const MUTE = 'var(--c-mute)';
const LINE = 'color-mix(in srgb, var(--c-ink) 25%, transparent)';
const mono = { fontFamily: 'var(--font-mono)', fontSize: 9.5 } as const;

function Frame({ h, children }: { h: number; children: React.ReactNode }) {
  return (
    <svg viewBox={`0 0 420 ${h}`} className="block h-auto w-full max-w-[30rem]" aria-hidden>
      {children}
    </svg>
  );
}

/** Two sensors report to one gateway: the environmental sensor sends three things (temperature, RSSI, location), the temperature sensor one. */
function Sensors({ t }: { t: number }) {
  const gw = { x: 352, y: 58 };
  const rows = [
    { y: 26, label: 'environmental', chips: ['21.4°C', '-63 dBm', 'Zone B'] },
    { y: 92, label: 'temperature', chips: ['3.9°C'] },
  ];
  const appear = easeOut(seg(t, 0, 0.35));
  const cycle = 3.2;
  const local = Math.max(0, t - 0.3) % cycle;
  return (
    <Frame h={124}>
      <g opacity={appear}>
        {/* gateway */}
        <rect x={gw.x - 14} y={gw.y - 14} width={28} height={28} rx={4} fill="var(--c-sheet)" stroke={INK} strokeWidth={1.2} />
        <path d={`M${gw.x - 5} ${gw.y + 4}v-6M${gw.x} ${gw.y + 4}v-10M${gw.x + 5} ${gw.y + 4}v-3`} stroke={BLUE} strokeWidth={1.6} strokeLinecap="round" />
        <text x={gw.x} y={gw.y + 30} textAnchor="middle" {...mono} fill={MUTE}>
          gateway
        </text>
      </g>
      {rows.map((r, ri) => {
        const sx = 30;
        const path = (p: number) => ({ x: sx + 22 + (gw.x - 16 - (sx + 22)) * p, y: r.y + (gw.y - r.y) * p });
        return (
          <g key={r.label}>
            <g opacity={easeOut(seg(t, 0.05 + ri * 0.1, 0.4 + ri * 0.1))}>
              <rect x={sx - 12} y={r.y - 12} width={24} height={24} rx={3} fill="var(--c-sheet)" stroke={INK} strokeWidth={1.2} />
              <circle cx={sx} cy={r.y} r={3} fill={BLUE} />
              <text x={sx - 12} y={r.y + 24} {...mono} fill={MUTE}>
                {r.label}
              </text>
              <line x1={sx + 14} y1={r.y} x2={gw.x - 16} y2={gw.y} stroke={LINE} strokeDasharray="3 4" />
            </g>
            {r.chips.map((c, ci) => {
              // Reduced motion (t is huge): the chips rest along the line, evenly spaced.
              const still = t >= 29;
              const start = 0.25 + ci * 0.42;
              const p = still ? 0.5 : clamp((local - start) / 1.5);
              if (p <= 0 || p >= 1) return null;
              const e = still ? (r.chips.length === 1 ? 0.5 : 0.22 + ci * 0.28) : easeOut(p);
              const { x, y } = path(e);
              const w = c.length * 5.9 + 10;
              return (
                <g key={c} transform={`translate(${x} ${y})`} opacity={p < 0.85 ? 1 : (1 - p) / 0.15}>
                  <rect x={-w / 2} y={-8} width={w} height={15} rx={7.5} fill="var(--c-sheet)" stroke={BLUE} strokeWidth={1} />
                  <text x={0} y={3} textAnchor="middle" {...mono} fill={INK}>
                    {c}
                  </text>
                </g>
              );
            })}
            <text x={gw.x - 64} y={r.y + (ri === 0 ? -14 : 22)} {...mono} fill={BLUE} opacity={easeOut(seg(t, 0.5, 0.8))} textAnchor="end">
              {r.chips.length === 3 ? '3 values' : '1 value'}
            </text>
          </g>
        );
      })}
    </Frame>
  );
}

/** A tag is heard by three gateways: three range circles grow until they meet at one point, and a pin drops there. */
function Tag({ t }: { t: number }) {
  const tag = { x: 210, y: 100 };
  const gws = [
    { x: 165, y: 68 },
    { x: 262, y: 76 },
    { x: 206, y: 152 },
  ];
  const pin = easeOut(seg(t, 1.45, 1.8));
  const pulse = t > 1.9 ? ((t - 1.9) % 1.6) / 1.6 : -1;
  return (
    <Frame h={214}>
      {gws.map((g, i) => {
        const d = Math.hypot(g.x - tag.x, g.y - tag.y);
        const grow = easeOut(seg(t, 0.2 + i * 0.18, 1.2 + i * 0.18));
        return (
          <g key={i} opacity={easeOut(seg(t, i * 0.1, 0.3 + i * 0.1))}>
            <circle cx={g.x} cy={g.y} r={d * grow} fill={BLUE} fillOpacity={0.04} stroke={BLUE} strokeWidth={1} strokeDasharray="4 4" opacity={0.75} />
            <rect x={g.x - 9} y={g.y - 9} width={18} height={18} rx={3} fill="var(--c-sheet)" stroke={INK} strokeWidth={1.2} />
            <text x={g.x + 14} y={g.y + 4} {...mono} fill={MUTE}>
              {`GW-${i + 1}`}
            </text>
          </g>
        );
      })}
      {pulse >= 0 && <circle cx={tag.x} cy={tag.y} r={6 + 14 * pulse} fill="none" stroke={BLUE} strokeWidth={1} opacity={0.6 * (1 - pulse)} />}
      <g transform={`translate(${tag.x} ${tag.y - 22 * (1 - pin)})`} opacity={pin}>
        <path d="M0 0c-4-6-8-9-8-14a8 8 0 0 1 16 0c0 5-4 8-8 14Z" fill={BLUE} />
        <circle cx={0} cy={-14} r={3} fill="var(--c-sheet)" />
      </g>
      <text x={tag.x + 14} y={tag.y + 4} {...mono} fill={INK} opacity={easeOut(seg(t, 1.7, 2))}>
        A-207 · located
      </text>
    </Frame>
  );
}

/** A pilot, start to finish: Scope, Install, Run, Review, then the whole span reads 2–6 weeks. */
function Pilot({ t }: { t: number }) {
  const steps = ['Scope', 'Install', 'Run', 'Review'];
  const x0 = 20;
  const x1 = 380;
  const y = 36;
  const draw = easeOut(seg(t, 0.1, 1.4));
  const span = easeOut(seg(t, 1.45, 1.8));
  return (
    <Frame h={86}>
      <line x1={x0} x2={x1} y1={y} y2={y} stroke={LINE} strokeWidth={1.2} />
      <line x1={x0} x2={x0 + (x1 - x0) * draw} y1={y} y2={y} stroke={BLUE} strokeWidth={1.6} />
      {steps.map((s, i) => {
        const x = x0 + ((x1 - x0) * i) / (steps.length - 1);
        const on = easeOut(seg(t, 0.1 + i * 0.4, 0.35 + i * 0.4));
        return (
          <g key={s}>
            <circle cx={x} cy={y} r={5} fill="var(--c-sheet)" stroke={on > 0.5 ? BLUE : LINE} strokeWidth={1.4} />
            <circle cx={x} cy={y} r={2.5 * on} fill={BLUE} />
            <text x={x} y={y - 12} textAnchor={i === 0 ? 'start' : i === steps.length - 1 ? 'end' : 'middle'} {...mono} fontSize={10.5} fill={on > 0.5 ? INK : MUTE}>
              {s}
            </text>
          </g>
        );
      })}
      <g opacity={span}>
        <path d={`M${x0} ${y + 18}v6H${x1}v-6`} fill="none" stroke={INK} strokeWidth={1} opacity={0.5} />
        <text x={(x0 + x1) / 2} y={y + 42} textAnchor="middle" {...mono} fontSize={11} fontWeight={600} fill={INK}>
          2–6 weeks
        </text>
      </g>
    </Frame>
  );
}

export function FaqVisualView({ kind, t }: { kind: FaqVisual; t: number }) {
  if (kind === 'sensors') return <Sensors t={t} />;
  if (kind === 'tag') return <Tag t={t} />;
  return <Pilot t={t} />;
}
