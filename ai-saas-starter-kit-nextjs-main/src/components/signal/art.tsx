/* Line drawings for the four layers of "Follow the signal". Each one wakes
   from faint grey to navy as the packet reaches it. Decorative only: the real
   content is the text beside them, so every drawing is aria-hidden. */

import type { ReactNode } from 'react';

const MONO = 'var(--font-mono)';
const SANS = 'var(--font-sans)';
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (w: number, a = 'var(--twin-ink)', b = 'var(--twin-sleep)') => `color-mix(in srgb, ${a} ${Math.round(clamp(w) * 100)}%, ${b})`;
const ink = (w: number) => mix(w);
/** Stroke weight: a touch heavier while a layer is active, so its drawing reads darker. */
const weight = (w: number, base = 1) => base + 0.35 * clamp((w - 0.5) * 2);
const blue = (w: number) => mix(w, 'var(--twin-blue)');
const red = 'var(--twin-red)';

function Frame({ children, label }: { children: ReactNode; label: string }) {
  return (
    <svg viewBox="0 0 220 150" className="block h-auto w-full overflow-visible" aria-hidden data-art={label}>
      {children}
    </svg>
  );
}

/** Rings that spread from a point once, q running 0 to 1. */
function Ripples({ x, y, q, color, n = 3 }: { x: number; y: number; q: number | null; color: string; n?: number }) {
  if (q === null || q >= 1) return null;
  return (
    <g>
      {Array.from({ length: n }, (_, k) => {
        const qq = clamp(q * 1.4 - k * 0.2);
        if (qq <= 0 || qq >= 1) return null;
        return <circle key={k} cx={x} cy={y} r={6 + qq * 26} fill="none" stroke={color} strokeWidth={1} opacity={1 - qq} />;
      })}
    </g>
  );
}

/* 1 · Sensors: a temperature sensor on the wall, an environmental sensor on a pallet. */
export function SensorsArt({ w, chip, blink }: { w: number; chip: number; blink: number | null }) {
  const s = ink(w);
  const sw = weight(w);
  const on = blink !== null && blink < 1 ? (Math.floor(blink * 6) % 2 === 0 ? 1 : 0.3) : 1;
  return (
    <Frame label="sensors">
      {/* wall and floor */}
      <polygon points="16,24 96,4 96,92 16,112" fill="var(--twin-side)" stroke={s} strokeWidth={sw} />
      <polyline points="16,112 108,140 204,116 96,92" fill="none" stroke={s} strokeWidth={sw} />
      {/* temperature sensor on the wall */}
      <polygon points="46,40 62,36 62,58 46,62" fill="var(--twin-top)" stroke={s} strokeWidth={sw + 0.1} />
      <circle cx={54} cy={45} r={2.6} fill={w > 0.5 ? 'var(--twin-blue)' : 'var(--twin-sleep)'} opacity={on} />
      <line x1={49} y1={55} x2={59} y2={52.5} stroke={s} strokeWidth={sw} />
      {/* pallet with a load and its sensor */}
      <polygon points="118,98 150,88 182,98 150,108" fill="var(--twin-top)" stroke={s} strokeWidth={sw} />
      <polygon points="118,98 150,108 150,114 118,104" fill="var(--twin-side)" stroke={s} strokeWidth={sw} />
      <polygon points="150,108 182,98 182,104 150,114" fill="var(--twin-side-2)" stroke={s} strokeWidth={sw} />
      <polygon points="124,96 150,104 150,80 124,72" fill="var(--twin-side)" stroke={s} strokeWidth={sw} />
      <polygon points="150,104 176,96 176,72 150,80" fill="var(--twin-side-2)" stroke={s} strokeWidth={sw} />
      <polygon points="124,72 150,64 176,72 150,80" fill="var(--twin-top)" stroke={s} strokeWidth={sw} />
      <polygon points="144,70 150,68 156,70 150,72" fill="var(--twin-top)" stroke={s} strokeWidth={sw} />
      <polygon points="144,70 150,72 150,64 144,62" fill="var(--twin-top)" stroke={s} strokeWidth={sw} />
      <polygon points="150,72 156,70 156,62 150,64" fill="var(--twin-side)" stroke={s} strokeWidth={sw} />
      <circle cx={150} cy={64.5} r={1.8} fill={w > 0.5 ? 'var(--twin-blue)' : 'var(--twin-sleep)'} opacity={on} />
      {/* the reading pops out */}
      {chip > 0.01 && (
        <g transform={`translate(74 30) scale(${chip}) translate(-74 -30)`} opacity={clamp(chip * 1.5)}>
          <line x1={62} y1={40} x2={74} y2={32} stroke="var(--twin-blue)" strokeWidth={1} />
          <rect x={72} y={18} width={70} height={20} rx={10} fill="var(--twin-card)" stroke="var(--twin-blue)" strokeOpacity={0.5} />
          <text x={107} y={32} textAnchor="middle" fontSize={10.5} fontFamily={MONO} fill="var(--twin-blue)">
            T-01 3.9°C
          </text>
        </g>
      )}
    </Frame>
  );
}

/* 2 · Gateways: a gateway on the wall, hearing every sensor in range. */
export function GatewayArt({ w, ripple, converge }: { w: number; ripple: number | null; converge: number }) {
  const s = ink(w);
  const sw = weight(w);
  const cx = 110;
  const cy = 62;
  const sources: [number, number][] = [
    [8, 20],
    [214, 36],
    [30, 140],
  ];
  return (
    <Frame label="gateways">
      <polygon points="40,30 180,10 180,110 40,130" fill="var(--twin-side)" stroke={s} strokeWidth={sw} opacity={0.9} />
      {/* gateway box */}
      <polygon points="92,56 122,50 122,76 92,82" fill="var(--twin-top)" stroke={s} strokeWidth={sw + 0.1} />
      <polygon points="122,50 132,54 132,80 122,76" fill="var(--twin-side-2)" stroke={s} strokeWidth={sw + 0.1} />
      <polygon points="92,56 102,60 132,54 122,50" fill="var(--twin-top)" stroke={s} strokeWidth={sw + 0.1} />
      <line x1={126} y1={52} x2={130} y2={22} stroke={s} strokeWidth={1.4} strokeLinecap="round" />
      <line x1={98} y1={58} x2={96} y2={36} stroke={s} strokeWidth={1.4} strokeLinecap="round" />
      {[0, 1, 2].map((k) => (
        <circle key={k} cx={99 + k * 7} cy={72 - k * 1.4} r={1.7} fill={w > 0.5 && k === 0 ? 'var(--twin-ok)' : s} />
      ))}
      {/* the mount */}
      <line x1={107} y1={82} x2={107} y2={96} stroke={s} strokeWidth={sw} />
      <Ripples x={cx} y={cy} q={ripple} color="var(--twin-blue)" />
      {/* faint packets from other sensors, arriving at the same time */}
      {converge > 0 &&
        converge < 1 &&
        sources.map(([x, y], k) => {
          const q = clamp(converge * 1.2 - k * 0.08);
          const px = x + (cx - x) * q;
          const py = y + (cy - y) * q;
          return <rect key={k} x={px - 3} y={py - 3} width={6} height={6} rx={1} fill="var(--twin-blue)" opacity={0.35 * (1 - q * 0.6)} />;
        })}
    </Frame>
  );
}

/* 3 · Platform: one chart, two tiles and the records list. */
export function PlatformArt({ w, points, tile, rows, alert }: { w: number; points: number[]; tile: number; rows: { time: string; text: string; alert?: boolean; enter: number }[]; alert: number }) {
  const s = ink(w);
  const sw = weight(w);
  const cx = (i: number) => 20 + i * 15;
  const cy = (v: number) => 92 - ((v - 2) / 9) * 52;
  const path = points.map((v, i) => `${i ? 'L' : 'M'}${cx(i)},${cy(v)}`).join('');
  const last = points.length - 1;
  const lastHigh = points[last] > 8;
  // Rolling tile value: the old reading slides up and out as the new one arrives.
  const prev = 3.8;
  const next = 3.9;
  return (
    <Frame label="platform">
      <rect x={8} y={6} width={204} height={138} rx={8} fill="var(--twin-card)" stroke={s} strokeWidth={sw + 0.1} />
      <line x1={8} y1={20} x2={212} y2={20} stroke={s} strokeWidth={sw} />
      {[0, 1, 2].map((k) => (
        <circle key={k} cx={18 + k * 7} cy={13} r={2} fill="none" stroke={s} strokeWidth={sw} />
      ))}
      {/* chart */}
      <line x1={16} y1={cy(8)} x2={124} y2={cy(8)} stroke={w > 0.5 ? red : s} strokeDasharray="3 3" strokeWidth={1} opacity={0.8} />
      <text x={124} y={cy(8) - 3} textAnchor="end" fontSize={7} fontFamily={MONO} fill={w > 0.5 ? red : s}>
        8.0
      </text>
      <path d={path} fill="none" stroke={blue(w)} strokeWidth={1.6} strokeLinejoin="round" />
      {lastHigh && <line x1={cx(last - 1)} y1={cy(points[last - 1])} x2={cx(last)} y2={cy(points[last])} stroke={red} strokeWidth={1.6} />}
      <circle cx={cx(last)} cy={cy(points[last])} r={2.6} fill={lastHigh ? red : blue(w)} />
      {/* tiles */}
      <rect x={134} y={28} width={70} height={30} rx={5} fill="none" stroke={s} strokeWidth={sw} />
      <text x={140} y={38} fontSize={7} fontFamily={MONO} fill="var(--twin-mute)">
        T-01
      </text>
      <svg x={140} y={40} width={60} height={15} overflow="hidden">
        <text x={0} y={12 - tile * 15} fontSize={11.5} fontWeight={600} fontFamily={MONO} fill={ink(w)} style={{ fontVariantNumeric: 'tabular-nums' }}>
          {prev.toFixed(1)}°C
        </text>
        <text x={0} y={27 - tile * 15} fontSize={11.5} fontWeight={600} fontFamily={MONO} fill={ink(w)} style={{ fontVariantNumeric: 'tabular-nums' }}>
          {next.toFixed(1)}°C
        </text>
      </svg>
      <rect x={134} y={62} width={70} height={30} rx={5} fill={alert > 0 ? 'var(--twin-red-soft)' : 'none'} stroke={alert > 0 ? red : s} strokeWidth={1} />
      <text x={140} y={72} fontSize={7} fontFamily={MONO} fill={alert > 0 ? red : 'var(--twin-mute)'}>
        ALERTS
      </text>
      <text x={140} y={86} fontSize={11.5} fontWeight={600} fontFamily={MONO} fill={alert > 0 ? red : ink(w)}>
        {alert > 0 ? '1 open' : '0 open'}
      </text>
      {/* records */}
      <text x={16} y={108} fontSize={7} fontFamily={MONO} fill="var(--twin-mute)">
        RECORDS
      </text>
      <line x1={16} y1={111} x2={204} y2={111} stroke={s} strokeWidth={0.8} opacity={0.6} />
      {rows.slice(-3).map((r, i, arr) => {
        const y = 121 + (arr.length - 1 - i) * 9.5;
        return (
          <g key={r.time} opacity={clamp(r.enter)} transform={`translate(${(1 - clamp(r.enter)) * -8} 0)`}>
            <text x={16} y={y} fontSize={7.5} fontFamily={MONO} fill={r.alert ? red : 'var(--twin-mute)'} style={{ fontVariantNumeric: 'tabular-nums' }}>
              {r.time}
            </text>
            <text x={66} y={y} fontSize={7.5} fontFamily={MONO} fill={r.alert ? red : ink(w)}>
              {r.text}
            </text>
          </g>
        );
      })}
    </Frame>
  );
}

/* 4 · Modules: the phone that gets the alert, a camera and tags. */
export function ModulesArt({ w, phone, cam, tag }: { w: number; phone: number; cam: number; tag: number }) {
  const s = ink(w);
  const sw = weight(w);
  const tick = (x: number, y: number, q: number) =>
    q > 0 ? (
      <g opacity={clamp(q * 2)}>
        <circle cx={x} cy={y} r={7} fill="var(--twin-ok)" />
        <path d={`M${x - 3.2},${y} l2.2,2.4 l4.2,-4.8`} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - clamp(q)} fill="none" stroke="var(--twin-on-accent)" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    ) : null;
  return (
    <Frame label="modules">
      {/* phone */}
      <rect x={14} y={8} width={74} height={136} rx={13} fill="var(--twin-card)" stroke={s} strokeWidth={1.2} />
      <rect x={42} y={13} width={18} height={4.5} rx={2.2} fill={s} />
      <rect x={20} y={24} width={62} height={112} rx={8} fill={phone > 0 ? 'var(--twin-floor)' : 'var(--twin-side)'} stroke={s} strokeWidth={0.8} opacity={0.9} />
      {phone > 0 && (
        <g opacity={clamp(phone * 1.5)} transform={`translate(0 ${(1 - clamp(phone)) * -10})`}>
          <rect x={24} y={32} width={54} height={40} rx={6} fill="var(--twin-card)" stroke={red} strokeOpacity={0.5} />
          <circle cx={30.5} cy={39} r={2} fill={red} />
          <foreignObject x={26} y={43} width={51} height={30}>
            <div style={{ fontFamily: SANS, fontSize: 7.2, lineHeight: 1.2, fontWeight: 600, color: 'var(--twin-ink)' }}>Cold room above 8.0°C</div>
          </foreignObject>
        </g>
      )}
      {/* camera */}
      <rect x={118} y={28} width={46} height={22} rx={4} fill="var(--twin-top)" stroke={s} strokeWidth={sw + 0.1} />
      <circle cx={170} cy={39} r={5} fill="none" stroke={s} strokeWidth={sw + 0.1} />
      <line x1={136} y1={50} x2={136} y2={62} stroke={s} strokeWidth={sw} />
      <line x1={126} y1={62} x2={146} y2={62} stroke={s} strokeWidth={sw} />
      {tick(196, 30, cam)}
      {/* tags */}
      <rect x={118} y={92} width={26} height={30} rx={6} fill="var(--twin-top)" stroke={s} strokeWidth={sw + 0.1} />
      <circle cx={131} cy={104} r={3} fill={w > 0.5 ? 'var(--twin-blue)' : s} />
      <rect x={152} y={98} width={20} height={24} rx={5} fill="var(--twin-top)" stroke={s} strokeWidth={sw + 0.1} />
      <circle cx={162} cy={108} r={2.4} fill={w > 0.5 ? 'var(--twin-blue)' : s} />
      {tick(196, 96, tag)}
    </Frame>
  );
}
