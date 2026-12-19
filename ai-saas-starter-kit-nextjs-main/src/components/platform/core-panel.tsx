'use client';

/* The core platform panel: a sensor board that assembles itself, then shows
   chiller 2 crossing its limit and the alert going out, with the checklist on
   the left ticking in step. Afterwards the tiles follow the shared sensor
   simulation, so the numbers match the readings strip. */

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { core } from '@/content/platform';
import { getReading, holdEvents, subscribe, type Reading } from '@/lib/sim';
import { TextLink } from '@/components/ui/text-link';
import { cn } from '@/lib/utils';
import { backOut, C, clamp, easeInOut, easeOut, lerp, seg, useCardClock } from './use-card-clock';
import { SvgOdo } from './odometer';
import { Eyebrow } from './eyebrow';

const DURATION = 6;
type Tile = { id: string; kind: 'temp' | 'env'; place: string; from: number };
const TILES: Tile[] = [
  { id: 'T-01', kind: 'temp', place: 'cold room 1', from: 0 },
  { id: 'T-02', kind: 'temp', place: 'freezer', from: 0 },
  { id: 'E-05', kind: 'env', place: 'dry store', from: 0 },
  { id: 'E-04', kind: 'env', place: 'pallet, dock', from: 0 },
  { id: 'T-05', kind: 'temp', place: 'chiller 2', from: 0 },
  { id: 'E-06', kind: 'env', place: 'loading bay', from: 0 },
];
/** Order the tiles arrive in: T-05 last. */
const ARRIVAL = [0, 1, 2, 3, 5, 4];
const RSSI: Record<string, string> = { 'E-05': '-63 dBm', 'E-04': '-61 dBm', 'E-06': '-70 dBm' };

/* Sequence timings, in seconds (listed in the delivery note). */
const T = {
  frame: [0, 0.5],
  header: [0.35, 0.7],
  tile0: 0.6,
  tileGap: 0.14,
  t05Climb: [2.1, 3.6],
  crossing: 3.05,
  inRange: 3.2,
  above: 3.45,
  alertRow: 3.9,
  checks: [1.25, 1.55, 3.95],
} as const;

const useReading = (id: string) => useSyncExternalStore((f) => subscribe(id, f), () => getReading(id), () => getReading(id));

function Glyph({ kind, x, y, color }: { kind: 'temp' | 'env'; x: number; y: number; color: string }) {
  return kind === 'temp' ? (
    <g>
      <circle cx={x} cy={y} r={5.5} fill="none" stroke={color} strokeWidth={1.6} />
      <circle cx={x} cy={y} r={1.7} fill={color} />
    </g>
  ) : (
    <g>
      <path d={`M${x + 3},${y - 5} V${y - 11}`} stroke={color} strokeWidth={1.6} />
      <rect x={x - 5} y={y - 5} width={10} height={10} rx={1.5} fill="none" stroke={color} strokeWidth={1.6} />
    </g>
  );
}

/** T-05's display: in range at about 5°C, then climbing over the limit. */
function t05Value(seq: number, live: number) {
  const climb = easeInOut(seg(seq, T.t05Climb[0], T.t05Climb[1]));
  return { v: lerp(5.0, live, climb), climb };
}

function TileView({ tile, i, seq, idle, highlight, reading }: { tile: Tile; i: number; seq: number; idle: number; highlight: boolean; reading: Reading }) {
  const order = ARRIVAL.indexOf(i);
  const t0 = T.tile0 + order * T.tileGap;
  const appear = backOut(seg(seq, t0, t0 + 0.35));
  if (appear <= 0) return null;
  const tw = 186;
  const th = 110;
  const x = 24 + (i % 2) * (tw + 12);
  const y = 26 + Math.floor(i / 2) * (th + 12);
  const isT05 = tile.id === 'T-05';
  const count = easeOut(seg(seq, t0 + 0.15, t0 + 0.75));
  let value = reading.value;
  let alert = reading.alert;
  let pts = reading.spark;
  if (isT05) {
    const { v, climb } = t05Value(seq, reading.value);
    value = v;
    alert = v > 8;
    // Flat around 5°C, with the tip bending up as it climbs.
    pts = reading.spark.map((p, k) => 4.8 + Math.sin(k * 0.9 + 1) * 0.12 + (k >= 13 ? ((k - 13) / 6) ** 1.4 * (v - 4.8) : 0));
    void climb;
  }
  const col = alert ? C.red : C.blue;
  const min = Math.min(...pts, isT05 ? 4.4 : Infinity);
  const max = Math.max(...pts);
  const span = Math.max(0.8, max - min);
  const sx = (k: number) => x + 12 + (k / (pts.length - 1)) * (tw - 24);
  const sy = (p: number) => y + 100 - ((p - min) / span) * 24;
  const d = pts.map((p, k) => `${sx(k).toFixed(1)},${sy(p).toFixed(1)}`).join(' ');
  const draw = seg(seq, t0 + 0.15, t0 + 0.8);
  const typed = isT05 ? Math.floor(seg(seq, T.crossing, T.crossing + 0.5) * 11) : 11;
  const pulse = alert ? 0.5 + 0.5 * Math.sin((seq + idle) * (isT05 && seq >= 6 ? 3 : 6)) : 0;
  const text = count <= 0 ? '--.-°C' : `${lerp(isT05 ? 0 : value - Math.sign(value || 1) * 6, value, count).toFixed(1)}°C`;
  return (
    <g transform={`translate(${x + tw / 2} ${y + th / 2}) scale(${0.94 + 0.06 * appear}) translate(${-x - tw / 2} ${-y - th / 2})`} opacity={Math.min(1, appear)}>
      <rect x={x} y={y} width={tw} height={th} fill={C.card} stroke={alert ? C.red : highlight ? C.blue : C.faint} strokeWidth={alert || highlight ? 1.6 : 1} />
      <Glyph kind={tile.kind} x={x + 18} y={y + 20} color={col} />
      {alert && <circle cx={x + 18} cy={y + 20} r={8 + pulse * 5} fill="none" stroke={C.red} strokeWidth={1} opacity={1 - pulse} />}
      <text x={x + 32} y={y + 24.5} fontSize={12.5} fontFamily={C.mono} fontWeight={600} fill={C.ink}>
        {tile.id}
      </text>
      <text x={x + tw - 12} y={y + 24.5} textAnchor="end" fontSize={11} fontFamily={C.mono} fill={C.mute}>
        {tile.place}
      </text>
      <SvgOdo text={text} x={x + 12} y={y + 62} size={23} fill={alert ? C.red : C.ink} />
      <text x={x + tw - 12} y={y + 62} textAnchor="end" fontSize={11.5} fontFamily={C.mono} fill={alert ? C.red : C.mute}>
        {alert ? 'above limit'.slice(0, typed) : (RSSI[tile.id] ?? '')}
      </text>
      <polyline points={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} fill="none" stroke={col} strokeWidth={1.5} strokeLinejoin="round" />
      {draw >= 1 && <circle cx={sx(pts.length - 1)} cy={sy(pts[pts.length - 1])} r={2.2} fill={col} />}
    </g>
  );
}

export default function CorePanel() {
  const ref = useRef<HTMLDivElement>(null);
  const clock = useCardClock(ref, DURATION, { sim: true });
  const { seq, idle } = clock;
  const [hoverPoint, setHoverPoint] = useState<number | null>(null);
  const readings = TILES.map((t) => useReading(t.id)); // eslint-disable-line react-hooks/rules-of-hooks
  const t05 = t05Value(seq, readings[4].value);

  // While chiller 2's story plays, other scripted events stand aside (one story at a time).
  const started = seq > 0;
  useEffect(() => {
    if (started) holdEvents((DURATION + 6) * 1000);
  }, [started]);

  // Summary, from the board itself.
  const alerts = readings.map((r, i) => (i === 4 ? t05.v > 8 : r.alert));
  const inRangeNow = alerts.filter((a) => !a).length;
  const aboveNow = alerts.filter(Boolean).length;
  const seqDone = seq >= DURATION;
  const inRangeShown = seqDone ? inRangeNow : seq >= T.inRange ? 5 : 6;
  const aboveShown = seqDone ? aboveNow : seq >= T.above ? 1 : 0;
  // Every sensor above its limit, by name: chiller 2 first, then the rest in board order.
  const aboveIds = seqDone ? [4, ...TILES.map((_, i) => i).filter((i) => i !== 4)].filter((i) => alerts[i]).map((i) => TILES[i].id) : aboveShown ? ['T-05'] : [];
  const aboveText = aboveShown ? `${aboveShown} · ${aboveIds.join(', ')}` : '0';
  const alertRow = easeOut(seg(seq, T.alertRow, T.alertRow + 0.45));

  // The big chart: chiller 2 over the last 24 h, drawn as it climbs.
  const N = 48;
  const chartPts = Array.from({ length: N }, (_, k) => {
    const base = 4.6 + 0.25 * Math.sin(k * 0.7) + 0.12 * Math.sin(k * 1.9);
    const rise = k > 32 ? ((k - 32) / 15) ** 1.5 * (t05.v - 4.7) : 0;
    return k === N - 1 ? t05.v : base + rise;
  });
  const cx = (k: number) => 438 + (k / (N - 1)) * 172;
  const cy = (v: number) => 170 - ((v - 2) / 9) * 108;
  const chartDraw = seg(seq, 1.3, T.t05Climb[1]);
  const shown = Math.max(2, Math.round(chartDraw * N));
  const path = chartPts.slice(0, shown).map((v, k) => `${k ? 'L' : 'M'}${cx(k).toFixed(1)},${cy(v).toFixed(1)}`).join('');
  let crossK = -1;
  for (let k = 1; k < shown; k++) if (chartPts[k - 1] <= 8 && chartPts[k] > 8) crossK = k;
  const over = crossK > 0 ? seg(seq, T.crossing, T.crossing + 0.5) : 0;
  const ly = cy(8);

  const highlightTile = (i: number) => (hoverPoint === 0 && TILES[i].kind === 'env') || (hoverPoint === 1 && TILES[i].kind === 'temp') || (hoverPoint === 2 && i === 4);
  const checks = T.checks.map((at) => seg(seq, at, at + 0.35));
  const frame = seg(seq, T.frame[0], T.frame[1]);
  const header = seg(seq, T.header[0], T.header[1]);

  return (
    <article className="grid items-center gap-x-6 gap-y-10 border-t border-ink/15 pt-10 lg:grid-cols-10 lg:pt-14">
      <div className="lg:col-span-4">
        <Eyebrow>Core platform</Eyebrow>
        <h3 className="display mt-4 text-d3">{core.name}</h3>
        <p className="mt-5 text-mute">{core.summary}</p>
        <ul className="mt-7 space-y-1">
          {core.points.map((pt, i) => (
            <li
              key={i}
              onPointerEnter={() => setHoverPoint(i)}
              onPointerLeave={() => setHoverPoint(null)}
              className={cn('-mx-2 flex gap-3 rounded-md px-2 py-1.5 text-[0.9375rem] transition-colors', hoverPoint === i && 'bg-[var(--twin-blue-soft)]')}
            >
              <svg width={16} height={16} viewBox="0 0 16 16" className="mt-0.5 shrink-0" aria-hidden>
                <circle cx={8} cy={8} r={7} fill="none" stroke={checks[i] > 0 ? 'var(--twin-blue)' : 'var(--twin-sleep)'} strokeWidth={1.2} />
                <path d="M4.6,8.2 l2.3,2.3 l4.6,-5" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - checks[i]} fill="none" stroke="var(--twin-blue)" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>{pt}</span>
            </li>
          ))}
        </ul>
        <TextLink href={`/platform/${core.slug}`} className="mt-9">
          Explore environmental monitoring
        </TextLink>
      </div>

      <figure ref={ref} {...clock.bind} className="overflow-hidden rounded-lg border bg-sheet lg:col-span-6" style={{ borderColor: `color-mix(in srgb, var(--c-steel) ${Math.round(seg(seq, 0.5, 0.9) * 100)}%, transparent)` }}>
        <figcaption className="flex items-center gap-2 border-b border-steel px-3.5 py-2.5 text-[0.75rem] font-semibold text-ink" style={{ opacity: header }}>
          <span className="size-1.5 shrink-0 rounded-full bg-signal" aria-hidden />
          <span className="truncate">Sensors · all sites</span>
        </figcaption>
        <svg viewBox="0 0 640 400" className="block h-auto w-full" aria-hidden>
          <rect width={640} height={400} fill={C.ground} />
          <rect x={1} y={1} width={638} height={398} fill="none" stroke={C.line} strokeOpacity={0.5} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - frame} opacity={1 - seg(seq, 0.7, 1.1)} />
          {TILES.map((t, i) => (
            <TileView key={t.id} tile={t} i={i} seq={seq} idle={idle} highlight={highlightTile(i)} reading={readings[i]} />
          ))}

          {/* chiller 2 in detail */}
          <g opacity={seg(seq, 1.2, 1.5)}>
            <text x={432} y={40} fontSize={12.5} fontFamily={C.mono} fontWeight={600} fill={C.ink}>
              T-05 chiller 2
            </text>
            <text x={616} y={40} textAnchor="end" fontSize={11} fontFamily={C.mono} fill={C.mute}>
              last 24 h
            </text>
            <rect x={432} y={52} width={184} height={128} fill={C.card} stroke={hoverPoint === 2 ? C.blue : C.faint} strokeWidth={hoverPoint === 2 ? 1.6 : 1} />
            <rect x={432} y={53} width={184} height={ly - 53} fill={C.redSoft} opacity={over} />
            <path d={`M432,${ly} H616`} stroke={C.red} strokeDasharray="5 4" />
            <text x={438} y={ly + 14} fontSize={10.5} fontFamily={C.mono} fill={C.red}>
              limit 8.0°C
            </text>
            <clipPath id="core-chart-below">
              <rect x={432} y={ly} width={184} height={180 - ly} />
            </clipPath>
            <clipPath id="core-chart-above">
              <rect x={432} y={52} width={184} height={ly - 52} />
            </clipPath>
            <path d={path} fill="none" stroke={C.blue} strokeWidth={2} strokeLinejoin="round" clipPath="url(#core-chart-below)" />
            <path d={path} fill="none" stroke={C.red} strokeWidth={2} strokeLinejoin="round" clipPath="url(#core-chart-above)" />
            {crossK > 0 && (
              <g opacity={over} transform={`translate(0 ${(1 - easeOut(over)) * -10})`}>
                <circle cx={cx(crossK)} cy={ly} r={4} fill={C.card} stroke={C.red} strokeWidth={1.6} />
                <line x1={cx(crossK)} y1={ly + 4} x2={cx(crossK)} y2={176} stroke={C.red} strokeWidth={1} strokeDasharray="2 3" />
                <text x={cx(crossK) - 4} y={ly - 9} textAnchor="end" fontSize={10} fontFamily={C.mono} fill={C.red}>
                  08:41
                </text>
              </g>
            )}
          </g>

          {/* summary */}
          {[
            { k: 'Sensors', v: '6 reporting', at: 1.6, tone: 'ink' },
            { k: 'In range', v: `${inRangeShown}`, at: 1.7, tone: 'ink' },
            { k: aboveIds.length > 2 ? 'Above' : 'Above limit', v: aboveText, at: 1.8, tone: aboveShown ? 'red' : 'ink' },
          ].map((r, i) => (
            <g key={r.k} opacity={seg(seq, r.at, r.at + 0.3)}>
              <path d={`M432,${206 + i * 42} H616`} stroke={C.faint} />
              <text x={432} y={231 + i * 42} fontSize={11.5} fontFamily={C.mono} fill={C.mute}>
                {r.k}
              </text>
              <SvgOdo text={r.v} x={616} y={231 + i * 42} size={11.5} weight={500} anchor="end" fill={r.tone === 'red' ? C.red : C.ink} />
            </g>
          ))}
          <g opacity={alertRow} transform={`translate(${(1 - alertRow) * 16} 0)`}>
            <path d="M432,332 H616" stroke={C.faint} />
            <rect x={428} y={334} width={192} height={38} fill={hoverPoint === 2 ? C.blueSoft : 'none'} />
            <text x={432} y={357} fontSize={11.5} fontFamily={C.mono} fill={C.ink}>
              Alert sent · supervisor
            </text>
            {/* a small paper plane, with a tick once delivered */}
            <path d="M603,351 l12,-5 l-4,12 l-2.5,-4.5 z" fill="none" stroke={C.blue} strokeWidth={1.2} strokeLinejoin="round" transform={`translate(${(1 - alertRow) * -6} 0)`} />
          </g>
          <path d="M432,374 H616" stroke={C.faint} opacity={seg(seq, 1.6, 1.9)} />
        </svg>
      </figure>
    </article>
  );
}

void clamp;
