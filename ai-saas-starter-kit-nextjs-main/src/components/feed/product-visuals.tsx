import type { ProductVisual as VisualId } from '@/content/platform';
import { cn } from '@/lib/utils';

/**
 * One code-drawn visual per product. Each shows the product's own output
 * rather than a generic illustration: a sensor board, a live tag map, a floor heat-map, a
 * verified SOP run and a site perimeter plan.
 */

const SIGNAL = 'var(--c-signal)';
const ALERT = 'var(--c-alert)';
const HULL = 'var(--scene-bg)';
const LINE = 'rgb(var(--ink-rgb) / 0.45)';
const FAINT = 'rgb(var(--ink-rgb) / 0.16)';
const MONO = 'var(--font-jetbrains), ui-monospace, monospace';

function Label({
  x,
  y,
  text,
  tone = 'ok',
  filled = false,
}: {
  x: number;
  y: number;
  text: string;
  tone?: 'ok' | 'alert' | 'plain';
  filled?: boolean;
}) {
  const color = tone === 'ok' ? SIGNAL : tone === 'alert' ? ALERT : 'rgb(var(--ink-rgb) / 0.7)';
  const w = text.length * 7.2 + 12;
  return (
    <g>
      <rect x={x} y={y} width={w} height={19} rx={4} fill={filled ? color : HULL} stroke={color} strokeOpacity={filled ? 1 : 0.4} />
      <text x={x + 6} y={y + 13.5} fontSize={12} fontFamily={MONO} fontWeight={600} fill={filled ? HULL : color}>
        {text}
      </text>
    </g>
  );
}

/* ───────── Environmental monitoring: every sensor on one screen ───────── */

type BoardSensor = {
  id: string;
  kind: 'temp' | 'env';
  place: string;
  value: string;
  rssi?: string;
  /** Shape of the sparkline: where it sits (0 to 1) and whether it climbs at the end. */
  level: number;
  alert?: boolean;
};

const BOARD: BoardSensor[] = [
  { id: 'T-01', kind: 'temp', place: 'cold room 1', value: '3.8°C', level: 0.35 },
  { id: 'T-02', kind: 'temp', place: 'freezer', value: '-18.4°C', level: 0.5 },
  { id: 'E-05', kind: 'env', place: 'dry store', value: '21.4°C', rssi: '-63 dBm', level: 0.45 },
  { id: 'E-04', kind: 'env', place: 'pallet, dock', value: '14.6°C', rssi: '-61 dBm', level: 0.3 },
  { id: 'T-05', kind: 'temp', place: 'chiller 2', value: '9.1°C', level: 0.3, alert: true },
  { id: 'E-06', kind: 'env', place: 'loading bay', value: '17.9°C', rssi: '-70 dBm', level: 0.55 },
];

/** A repeatable wobble for sparklines, so server and browser draw the same line. */
function spark(seed: number, level: number, climb: boolean, x: number, y: number, w: number, h: number) {
  const n = 28;
  return Array.from({ length: n }, (_, i) => {
    const wobble = 0.09 * Math.sin(i * 0.9 + seed) + 0.05 * Math.sin(i * 2.3 + seed * 2);
    const rise = climb ? Math.max(0, (i - n * 0.55) / (n * 0.45)) ** 1.4 * 0.62 : 0;
    const v = Math.min(1, Math.max(0, level + wobble + rise));
    return `${(x + (i / (n - 1)) * w).toFixed(1)},${(y + h - v * h).toFixed(1)}`;
  }).join(' ');
}

function SensorGlyph({ kind, x, y, color }: { kind: 'temp' | 'env'; x: number; y: number; color: string }) {
  return kind === 'temp' ? (
    <g>
      <circle cx={x} cy={y} r={5.5} fill="none" stroke={color} strokeWidth={1.75} />
      <circle cx={x} cy={y} r={1.75} fill={color} />
    </g>
  ) : (
    <g>
      <path d={`M${x + 3},${y - 5} V${y - 11}`} stroke={color} strokeWidth={1.75} />
      <rect x={x - 5} y={y - 5} width={10} height={10} rx={1.5} fill="none" stroke={color} strokeWidth={1.75} />
    </g>
  );
}

function ClimateBoard() {
  const tw = 186;
  const th = 110;
  return (
    <svg viewBox="0 0 640 400" className="block h-auto w-full" role="img" aria-label="A board of six sensors with their current temperature and trend. Environmental sensors also show signal strength. One temperature sensor is above its limit and highlighted.">
      <rect width={640} height={400} fill="var(--scene-bg)" />

      {BOARD.map((s, i) => {
        const x = 24 + (i % 2) * (tw + 12);
        const y = 26 + Math.floor(i / 2) * (th + 12);
        const color = s.alert ? ALERT : SIGNAL;
        return (
          <g key={s.id}>
            <rect x={x} y={y} width={tw} height={th} fill={HULL} stroke={s.alert ? ALERT : FAINT} strokeWidth={s.alert ? 1.5 : 1} />
            <SensorGlyph kind={s.kind} x={x + 18} y={y + 20} color={color} />
            <text x={x + 32} y={y + 24.5} fontSize={12.5} fontFamily={MONO} fontWeight={600} fill="var(--scene-ink)">{s.id}</text>
            <text x={x + tw - 12} y={y + 24.5} textAnchor="end" fontSize={11} fontFamily={MONO} fill="rgb(var(--ink-rgb) / 0.55)">{s.place}</text>
            <text x={x + 12} y={y + 62} fontSize={24} fontFamily={MONO} fontWeight={700} fill={s.alert ? ALERT : 'var(--scene-ink)'}>{s.value}</text>
            <text x={x + tw - 12} y={y + 62} textAnchor="end" fontSize={11.5} fontFamily={MONO} fill={s.alert ? ALERT : 'rgb(var(--ink-rgb) / 0.6)'}>
              {s.alert ? 'above limit' : (s.rssi ?? '')}
            </text>
            {s.alert && <path d={`M${x + 12},${y + 84} H${x + tw - 12}`} stroke={ALERT} strokeOpacity={0.7} strokeDasharray="4 4" />}
            <polyline points={spark(i + 1, s.level, Boolean(s.alert), x + 12, y + 74, tw - 24, 26)} fill="none" stroke={color} strokeWidth={1.5} />
          </g>
        );
      })}

      {/* Detail: the sensor that needs attention */}
      <g>
        <text x={432} y={40} fontSize={12.5} fontFamily={MONO} fontWeight={600} fill="var(--scene-ink)">T-05 chiller 2</text>
        <text x={616} y={40} textAnchor="end" fontSize={11} fontFamily={MONO} fill="rgb(var(--ink-rgb) / 0.5)">last 24 h</text>
        <rect x={432} y={52} width={184} height={128} fill={HULL} stroke={FAINT} />
        <rect x={432} y={110} width={184} height={46} fill={SIGNAL} fillOpacity={0.06} />
        <path d="M432,110 H616" stroke={ALERT} strokeDasharray="5 4" />
        <text x={438} y={104} fontSize={10.5} fontFamily={MONO} fill={ALERT}>limit 8.0°C</text>
        <polyline points={spark(5, 0.3, true, 438, 62, 172, 108)} fill="none" stroke={SIGNAL} strokeWidth={2} />
        <polyline points={spark(5, 0.3, true, 438, 62, 172, 108)} fill="none" stroke={ALERT} strokeWidth={2} clipPath="url(#board-over-limit)" />
        <clipPath id="board-over-limit">
          <rect x={432} y={52} width={184} height={58} />
        </clipPath>
        <circle cx={610} cy={78} r={8} fill="none" stroke={ALERT} strokeWidth={1.5} className="pulse-ring" />
      </g>
      {[
        ['Sensors', '6 reporting', 'ok'],
        ['In range', '5', 'ok'],
        ['Above limit', '1, chiller 2', 'alert'],
        ['Alert sent', 'to shift supervisor', 'ok'],
      ].map(([k, v, tone], i) => (
        <g key={k}>
          <path d={`M432,${206 + i * 42} H616`} stroke={FAINT} />
          <text x={432} y={231 + i * 42} fontSize={11.5} fontFamily={MONO} fill="rgb(var(--ink-rgb) / 0.55)">{k}</text>
          <text x={616} y={231 + i * 42} textAnchor="end" fontSize={11.5} fontFamily={MONO} fill={tone === 'alert' ? ALERT : 'var(--scene-ink)'}>{v}</text>
        </g>
      ))}
      <path d="M432,374 H616" stroke={FAINT} />
    </svg>
  );
}

/* ───────── Tracking: live map of tags and gateways ───────── */

const ROOMS = [
  { name: 'Receiving', x: 24, y: 40, w: 140, h: 130 },
  { name: 'Production', x: 164, y: 40, w: 270, h: 196 },
  { name: 'Warehouse', x: 24, y: 170, w: 140, h: 188 },
  { name: 'Cold room', x: 164, y: 236, w: 124, h: 122 },
  { name: 'Dispatch', x: 288, y: 236, w: 146, h: 122 },
];

const GATEWAYS = [
  { x: 94, y: 104 },
  { x: 250, y: 120 },
  { x: 372, y: 150 },
  { x: 94, y: 268 },
  { x: 226, y: 300 },
  { x: 362, y: 300 },
];

type MapTag = { kind: 'worker' | 'asset' | 'env'; x: number; y: number; alert?: boolean };

const MAP_TAGS: MapTag[] = [
  { kind: 'worker', x: 208, y: 86 },
  { kind: 'worker', x: 330, y: 102 },
  { kind: 'worker', x: 396, y: 200 },
  { kind: 'worker', x: 62, y: 232 },
  { kind: 'asset', x: 58, y: 70 },
  { kind: 'asset', x: 128, y: 140 },
  { kind: 'asset', x: 60, y: 318 },
  { kind: 'asset', x: 126, y: 300 },
  { kind: 'asset', x: 296, y: 180 },
  { kind: 'asset', x: 404, y: 328 },
  { kind: 'asset', x: 322, y: 268 },
  { kind: 'env', x: 400, y: 62 },
  { kind: 'env', x: 190, y: 332, alert: true },
  { kind: 'env', x: 44, y: 186 },
];

function TagMark({ kind, x, y, color = SIGNAL }: { kind: MapTag['kind']; x: number; y: number; color?: string }) {
  if (kind === 'worker') return <circle cx={x} cy={y} r={5} fill={color} />;
  if (kind === 'asset') return <rect x={x - 4.5} y={y - 4.5} width={9} height={9} fill={HULL} stroke={color} strokeWidth={2} />;
  return <path d={`M${x},${y - 6} L${x + 6},${y + 5} H${x - 6} Z`} fill={color} />;
}

const TELEMETRY = [
  { id: 'W-014', kind: 'worker tag', zone: 'Production', value: '-58 dBm' },
  { id: 'A-207', kind: 'asset tag', zone: 'Warehouse', value: '-64 dBm' },
  { id: 'A-112', kind: 'asset tag', zone: 'Dispatch', value: '-71 dBm' },
  { id: 'T-01', kind: 'temp sensor', zone: 'Cold room', value: '9.8°C', alert: true },
];

function LiveMap() {
  return (
    <svg viewBox="0 0 640 400" className="block h-auto w-full" role="img" aria-label="Live map of a site showing worker, asset and environmental tags at their positions, the gateways that detect them, and a telemetry list with signal strength and temperature.">
      <rect width={640} height={400} fill="var(--scene-bg)" />

      {/* Gateway coverage */}
      {GATEWAYS.map((g) => (
        <circle key={`r-${g.x}-${g.y}`} cx={g.x} cy={g.y} r={66} fill={SIGNAL} fillOpacity={0.045} stroke={SIGNAL} strokeOpacity={0.18} />
      ))}

      {/* Floor plan */}
      {ROOMS.map((r) => (
        <g key={r.name}>
          <rect x={r.x} y={r.y} width={r.w} height={r.h} fill="none" stroke={LINE} strokeWidth={1.25} />
          <text x={r.x + 8} y={r.y + 17} fontSize={11} fontFamily={MONO} fill="rgb(var(--ink-rgb) / 0.5)">
            {r.name}
          </text>
        </g>
      ))}
      {/* Doorways */}
      <path d="M164,96 v26 M164,286 v24 M288,286 v24 M84,170 h28 M340,236 h30" stroke="var(--scene-bg)" strokeWidth={4} />

      {/* A worker's path through the site */}
      <path className="dash-flow" d="M62,232 L98,186 L98,150 L150,108 L208,86" fill="none" stroke={SIGNAL} strokeWidth={1.5} strokeDasharray="6 10" strokeOpacity={0.8} />

      {GATEWAYS.map((g) => (
        <rect key={`g-${g.x}-${g.y}`} x={g.x - 5} y={g.y - 5} width={10} height={10} transform={`rotate(45 ${g.x} ${g.y})`} fill="var(--scene-bg)" stroke="var(--scene-ink)" strokeWidth={1.5} />
      ))}

      {MAP_TAGS.map((t) => (
        <TagMark key={`${t.kind}-${t.x}-${t.y}`} kind={t.kind} x={t.x} y={t.y} color={t.alert ? ALERT : SIGNAL} />
      ))}
      <circle cx={208} cy={86} r={8} fill="none" stroke={SIGNAL} strokeWidth={1.5} className="pulse-ring" />
      <circle cx={190} cy={332} r={8} fill="none" stroke={ALERT} strokeWidth={1.5} className="pulse-ring" />
      <Label x={218} y={62} text="W-014" filled />
      <Label x={202} y={322} text="T-01 9.8°C" tone="alert" filled />

      {/* Telemetry */}
      <g>
        <text x={452} y={54} fontSize={12.5} fontFamily={MONO} fontWeight={600} fill="var(--scene-ink)">telemetry</text>
        <text x={616} y={54} textAnchor="end" fontSize={11} fontFamily={MONO} fill="rgb(var(--ink-rgb) / 0.5)">live</text>
        {TELEMETRY.map((t, i) => {
          const y = 68 + i * 56;
          const color = t.alert ? ALERT : SIGNAL;
          return (
            <g key={t.id}>
              <path d={`M452,${y} H616`} stroke={FAINT} />
              <text x={452} y={y + 22} fontSize={12.5} fontFamily={MONO} fontWeight={600} fill={color}>{t.id}</text>
              <text x={616} y={y + 22} textAnchor="end" fontSize={11.5} fontFamily={MONO} fill="rgb(var(--ink-rgb) / 0.6)">{t.kind}</text>
              <text x={452} y={y + 42} fontSize={11.5} fontFamily={MONO} fill="rgb(var(--ink-rgb) / 0.85)">{t.zone}</text>
              <text x={616} y={y + 42} textAnchor="end" fontSize={11.5} fontFamily={MONO} fill={t.alert ? ALERT : 'var(--scene-ink)'}>{t.value}</text>
            </g>
          );
        })}
        <path d="M452,292 H616" stroke={FAINT} />
      </g>

      {/* Legend */}
      <g fontSize={11.5} fontFamily={MONO} fill="rgb(var(--ink-rgb) / 0.65)">
        <TagMark kind="worker" x={458} y={314} />
        <text x={472} y={318}>worker tag</text>
        <TagMark kind="asset" x={458} y={334} />
        <text x={472} y={338}>asset tag</text>
        <TagMark kind="env" x={458} y={354} />
        <text x={472} y={358}>environmental sensor</text>
        <rect x={453} y={369} width={10} height={10} transform="rotate(45 458 374)" fill="var(--scene-bg)" stroke="var(--scene-ink)" strokeWidth={1.5} />
        <text x={472} y={378}>gateway</text>
      </g>
    </svg>
  );
}

/* ───────── Workforce: floor heat-map ───────── */

const COLS = 13;
const ROWS = 7;
const CELL = 44;
const OX = 34;
const OY = 46;

function heat(c: number, r: number) {
  const g = (cx: number, cy: number, s: number) => Math.exp(-((c - cx) ** 2 + (r - cy) ** 2) / s);
  return {
    ok: Math.min(1, g(2.2, 3, 3.2) * 0.75 + g(10.2, 3.6, 4.5) * 0.6 + g(6, 5.6, 5) * 0.3),
    alert: g(6.3, 2.7, 2.4),
  };
}

function Heatmap() {
  const cells = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const v = heat(c, r);
      const hot = v.alert > 0.22;
      cells.push(
        <rect
          key={`${c}-${r}`}
          x={OX + c * CELL + 1.5}
          y={OY + r * CELL + 1.5}
          width={CELL - 3}
          height={CELL - 3}
          fill={hot ? ALERT : SIGNAL}
          fillOpacity={Number((hot ? 0.15 + v.alert * 0.75 : 0.03 + v.ok * 0.6).toFixed(3))}
        />
      );
    }
  }
  return (
    <svg viewBox="0 0 640 400" className="block h-auto w-full" role="img" aria-label="Floor plan heat-map showing where time is spent on the line, with a bottleneck highlighted at station B.">
      <rect width={640} height={400} fill="var(--scene-bg)" />
      {cells}
      {/* Walls, line and stations */}
      <rect x={OX} y={OY} width={COLS * CELL} height={ROWS * CELL} fill="none" stroke={LINE} strokeWidth={1.5} />
      <path d={`M${OX + 5 * CELL},${OY} v-10 M${OX + 7 * CELL},${OY} v-10`} stroke={LINE} strokeWidth={1.5} />
      <rect x={OX + 30} y={OY + 3 * CELL + 10} width={COLS * CELL - 60} height={24} fill={HULL} stroke={LINE} />
      {['A', 'B', 'C', 'D'].map((s, i) => {
        const x = OX + 66 + i * 148;
        return (
          <g key={s}>
            <rect x={x} y={OY + 2 * CELL - 4} width={56} height={40} fill="none" stroke={LINE} />
            <text x={x + 28} y={OY + 2 * CELL + 21} textAnchor="middle" fontSize={13} fontFamily={MONO} fill="rgb(var(--ink-rgb) / 0.8)">
              {s}
            </text>
          </g>
        );
      })}
      <path
        className="dash-flow"
        d={`M${OX + 20},${OY + 6 * CELL + 10} H${OX + 250} V${OY + 4 * CELL + 16} H${OX + 500} V${OY + 6 * CELL + 10}`}
        fill="none"
        stroke={SIGNAL}
        strokeWidth={1.5}
        strokeDasharray="6 10"
      />
      <circle cx={OX + 6.8 * CELL} cy={OY + 3.2 * CELL} r={10} fill="none" stroke={ALERT} strokeWidth={1.5} className="pulse-ring" />
      <Label x={OX + 6.2 * CELL + 30} y={OY + 0.45 * CELL} text="station B queue building" tone="alert" filled />
      <Label x={OX + 16} y={OY + 0.45 * CELL} text="station A steady" />
      {/* Legend */}
      <g>
        <text x={OX} y={382} fontSize={11.5} fontFamily={MONO} fill="rgb(var(--ink-rgb) / 0.6)">less time</text>
        {[0.12, 0.28, 0.45, 0.62].map((o, i) => (
          <rect key={o} x={OX + 76 + i * 22} y={372} width={20} height={12} fill={SIGNAL} fillOpacity={o} />
        ))}
        <rect x={OX + 76 + 4 * 22} y={372} width={20} height={12} fill={ALERT} fillOpacity={0.85} />
        <text x={OX + 76 + 5 * 22 + 8} y={382} fontSize={11.5} fontFamily={MONO} fill="rgb(var(--ink-rgb) / 0.6)">more time</text>
      </g>
    </svg>
  );
}

/* ───────── Compliance: a verified SOP run ───────── */

const STEPS = [
  { name: 'Scan part', state: 'ok' },
  { name: 'Fit gasket', state: 'ok' },
  { name: 'Torque bolts', state: 'ok' },
  { name: 'Visual check', state: 'ok' },
  { name: 'Apply label', state: 'skipped' },
  { name: 'Pack', state: 'ok' },
] as const;

function SopRun() {
  const fw = 88;
  const gap = 12;
  const x0 = 26;
  return (
    <svg viewBox="0 0 640 400" className="block h-auto w-full" role="img" aria-label="A six-step procedure verified step by step, with one skipped step flagged and a video clip saved as evidence.">
      <rect width={640} height={400} fill="var(--scene-bg)" />
      <text x={x0} y={48} fontSize={13} fontFamily={MONO} fontWeight={600} fill="var(--scene-ink)">SOP-114 gasket fit</text>
      <text x={614} y={48} textAnchor="end" fontSize={12} fontFamily={MONO} fill="rgb(var(--ink-rgb) / 0.55)">station B  shift 2</text>
      <path d={`M${x0},66 H614`} stroke={FAINT} />

      {/* Evidence frames */}
      <path d={`M${x0 + fw / 2},192 H${x0 + 5 * (fw + gap) + fw / 2}`} stroke={FAINT} />
      {STEPS.map((s, i) => {
        const x = x0 + i * (fw + gap);
        const skipped = s.state === 'skipped';
        const color = skipped ? ALERT : SIGNAL;
        return (
          <g key={s.name}>
            <rect x={x} y={92} width={fw} height={66} fill={HULL} stroke={color} strokeWidth={skipped ? 2 : 1} strokeDasharray={skipped ? '5 4' : undefined} />
            {skipped ? (
              <text x={x + fw / 2} y={130} textAnchor="middle" fontSize={12} fontFamily={MONO} fill={ALERT}>missing</text>
            ) : (
              <g stroke={LINE} fill="none" strokeWidth={1.25}>
                <rect x={x + 30} y={122} width={28} height={18} />
                <path d={`M${x + 12},152 L${x + 30},132 M${x + 76},152 L${x + 58},132`} strokeLinecap="round" />
                <circle cx={x + 44} cy={110} r={5} />
              </g>
            )}
            <circle cx={x + fw / 2} cy={192} r={11} fill={HULL} stroke={color} strokeWidth={1.5} />
            {skipped ? (
              <path d={`M${x + fw / 2},186 v7 M${x + fw / 2},197 v1`} stroke={ALERT} strokeWidth={2.5} />
            ) : (
              <path d={`M${x + fw / 2 - 5},192 l3.5,3.5 l6.5,-7.5`} fill="none" stroke={SIGNAL} strokeWidth={2} />
            )}
            <text x={x + fw / 2} y={226} textAnchor="middle" fontSize={11.5} fontFamily={MONO} fill={skipped ? ALERT : 'rgb(var(--ink-rgb) / 0.85)'}>
              {s.name}
            </text>
          </g>
        );
      })}

      {/* Audit record */}
      {[
        ['Verified', '5 of 6 steps', 'ok'],
        ['Deviation', 'step 5 skipped, supervisor notified', 'alert'],
        ['Evidence', 'video clip saved for every step', 'ok'],
      ].map(([k, v, tone], i) => (
        <g key={k}>
          <path d={`M${x0},${262 + i * 40} H614`} stroke={FAINT} />
          <text x={x0} y={288 + i * 40} fontSize={12.5} fontFamily={MONO} fill="rgb(var(--ink-rgb) / 0.55)">{k}</text>
          <text x={x0 + 130} y={288 + i * 40} fontSize={12.5} fontFamily={MONO} fill={tone === 'alert' ? ALERT : 'var(--scene-ink)'}>{v}</text>
        </g>
      ))}
      <path d={`M${x0},382 H614`} stroke={FAINT} />
    </svg>
  );
}

/* ───────── Surveillance: site perimeter ───────── */

function cone(cx: number, cy: number, angle: number, spread = 34, len = 92) {
  const rad = (d: number) => (d * Math.PI) / 180;
  const p = (a: number) => `${(cx + Math.cos(rad(a)) * len).toFixed(1)},${(cy + Math.sin(rad(a)) * len).toFixed(1)}`;
  return `M${cx},${cy} L${p(angle - spread / 2)} A${len},${len} 0 0 1 ${p(angle + spread / 2)} Z`;
}

const CAMS = [
  { x: 60, y: 62, a: 48 },
  { x: 580, y: 62, a: 132 },
  { x: 60, y: 338, a: -38 },
  { x: 318, y: 62, a: 90 },
  { x: 318, y: 214, a: 62 },
];

function Perimeter() {
  return (
    <svg viewBox="0 0 640 400" className="block h-auto w-full" role="img" aria-label="Site plan with camera coverage along the perimeter and an alert at gate 3.">
      <rect width={640} height={400} fill="var(--scene-bg)" />
      {/* Fence with gates */}
      <path d="M60,62 H250 M300,62 H580 V200 M580,250 V338 H400 M350,338 H60 V62" fill="none" stroke={LINE} strokeWidth={1.5} strokeDasharray="2 6" />
      {/* Camera coverage */}
      {CAMS.map((c) => (
        <path key={`${c.x}-${c.y}`} d={cone(c.x, c.y, c.a)} fill={SIGNAL} fillOpacity={0.1} stroke={SIGNAL} strokeOpacity={0.35} />
      ))}
      {/* Buildings */}
      <g fill={HULL} stroke={LINE}>
        <rect x={110} y={110} width={190} height={104} />
        <rect x={348} y={110} width={150} height={66} />
        <rect x={110} y={250} width={110} height={54} />
        <rect x={430} y={236} width={104} height={70} />
      </g>
      <rect x={430} y={236} width={104} height={70} fill="none" stroke={SIGNAL} strokeWidth={1.5} />
      <g fontSize={12} fontFamily={MONO} fill="rgb(var(--ink-rgb) / 0.7)">
        <text x={124} y={134}>Production hall</text>
        <text x={362} y={134}>Warehouse</text>
        <text x={124} y={274}>Offices</text>
        <text x={442} y={260}>Chemical</text>
        <text x={442} y={276}>store</text>
      </g>
      <g fontSize={11.5} fontFamily={MONO} fill="rgb(var(--ink-rgb) / 0.5)">
        <text x={258} y={52}>gate 1</text>
        <text x={590} y={229}>gate 2</text>
        <text x={356} y={358}>gate 3</text>
      </g>
      {CAMS.map((c) => (
        <circle key={`dot-${c.x}-${c.y}`} cx={c.x} cy={c.y} r={4} fill={SIGNAL} />
      ))}
      {/* Alert at gate 3 */}
      <circle cx={375} cy={338} r={9} fill="none" stroke={ALERT} strokeWidth={1.5} className="pulse-ring" />
      <circle cx={375} cy={338} r={5} fill={ALERT} />
      <Label x={236} y={368} text="gate 3 entry outside permitted hours" tone="alert" filled />
      <Label x={430} y={312} text="restricted" />
    </svg>
  );
}

const visuals: Record<VisualId, { osd: string; render: () => React.ReactNode }> = {
  climate: { osd: 'Sensors · all sites', render: ClimateBoard },
  livemap: { osd: 'Live map · all tags', render: LiveMap },
  heatmap: { osd: 'Floor · line 2 · last 60 min', render: Heatmap },
  sop: { osd: 'Compliance · run record', render: SopRun },
  perimeter: { osd: 'Site perimeter', render: Perimeter },
};

export default function ProductVisual({ id, className }: { id: VisualId; className?: string }) {
  const v = visuals[id];
  return (
    <figure className={cn('overflow-hidden rounded-lg border border-steel bg-sheet', className)}>
      <figcaption className="flex items-center gap-2 border-b border-steel px-3.5 py-2.5 text-[0.75rem] font-semibold text-ink">
        <span className="size-1.5 shrink-0 rounded-full bg-signal" aria-hidden />
        <span className="truncate">{v.osd}</span>
      </figcaption>
      {v.render()}
    </figure>
  );
}
