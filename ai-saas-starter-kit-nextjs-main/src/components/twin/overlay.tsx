/* Screen-space layer over the camera: labels, the chart card, the SOP
   checklist, detection boxes, the phone and the outro counter. Everything here
   keeps a fixed size while the camera zooms, and is placed in viewBox units. */

import { useId, type ReactElement } from 'react';
import { OPERATOR_Y, STATIONS } from './facility';
import type { View } from './iso';
import { backOut, clamp, easeOut, lerp, seg, smooth, win } from './math';
import { alertAt, coldTemp, intruder, intruderInZone, LIMIT, SOP_SKIP_SEEN, SOP_STEPS } from './timeline';
import type { Label } from './world';

const MONO = 'var(--font-mono)';
const SANS = 'var(--font-sans)';
const INK = 'var(--twin-ink)';
const MUTE = 'var(--twin-mute)';
const BLUE = 'var(--twin-blue)';
const RED = 'var(--twin-red)';
const OK = 'var(--twin-ok)';
const CARD = 'var(--twin-card)';
const FAINT = 'var(--twin-faint)';
const tnum = { fontVariantNumeric: 'tabular-nums' as const };

type Rect = { x: number; y: number; w: number; h: number };
const hit = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/** Odometer: each digit rolls to the next, with tabular figures. */
function Odo({ value, decimals = 1, x, y, size, fill = INK, weight = 600, minDigits = 1 }: { value: number; decimals?: number; x: number; y: number; size: number; fill?: string; weight?: number; minDigits?: number }) {
  const id = useId().replace(/:/g, '');
  const v = Math.max(0, value) * 10 ** decimals;
  const intDigits = Math.max(minDigits, Math.floor(Math.max(1, value)).toString().length);
  const n = intDigits + decimals;
  const cw = size * 0.62;
  const lh = size * 1.2;
  const out: ReactElement[] = [];
  let cx = x;
  // A digit holds still for most of its step and rolls over in the last part,
  // taking any 9s above it along, like a real odometer.
  const f = v - Math.floor(v);
  const r0 = clamp((f - 0.72) / 0.28);
  const roll0 = r0 * r0 * (3 - 2 * r0);
  for (let pos = n - 1; pos >= 0; pos--) {
    const unit = 10 ** pos;
    const digit = Math.floor(v / unit) % 10;
    const carry = pos === 0 || Math.floor(v) % unit === unit - 1;
    const roll = carry ? roll0 : 0;
    // A leading zero is left blank, so "12" counts up as " 9" then "10", never "09".
    const leading = pos > decimals && Math.floor(v / unit) === 0;
    out.push(
      <text key={`a${pos}`} x={cx} y={y - roll * lh} fontSize={size} fontFamily={MONO} fontWeight={weight} fill={fill} style={tnum}>
        {leading ? '' : digit}
      </text>,
      <text key={`b${pos}`} x={cx} y={y + (1 - roll) * lh} fontSize={size} fontFamily={MONO} fontWeight={weight} fill={fill} style={tnum}>
        {(digit + 1) % 10}
      </text>
    );
    cx += cw;
    if (pos === decimals && decimals > 0) {
      out.push(
        <text key="dot" x={cx - cw * 0.12} y={y} fontSize={size} fontFamily={MONO} fontWeight={weight} fill={fill}>
          .
        </text>
      );
      cx += cw * 0.6;
    }
  }
  return (
    <g>
      <clipPath id={`odo${id}`}>
        <rect x={x - 2} y={y - size * 0.92} width={cx - x + 4} height={size * 1.12} />
      </clipPath>
      <g clipPath={`url(#odo${id})`}>{out}</g>
    </g>
  );
}
const odoWidth = (value: number, decimals: number, size: number, minDigits = 1) =>
  (Math.max(minDigits, Math.floor(Math.max(1, value)).toString().length) + decimals) * size * 0.62 + (decimals ? size * 0.62 * 0.6 : 0);

function Card({ r, children, opacity, dy = 0, tone }: { r: Rect; children: React.ReactNode; opacity: number; dy?: number; tone?: string }) {
  if (opacity <= 0.001) return null;
  return (
    <g opacity={opacity} transform={`translate(0 ${dy})`}>
      <rect x={r.x} y={r.y + 3} width={r.w} height={r.h} rx={11} fill={INK} opacity={0.05} />
      <rect x={r.x} y={r.y} width={r.w} height={r.h} rx={11} fill={CARD} stroke={tone ?? FAINT} strokeWidth={1} />
      {children}
    </g>
  );
}

/* ───────── Chart card: the cold room's temperature, drawn as it arrives ───────── */

function ChartCard({ t, r, k }: { t: number; r: Rect; k: number }) {
  const inP = backOut(seg(t, 4.0, 4.55));
  const op = Math.min(seg(t, 4.0, 4.3), 1 - smooth(seg(t, 12.6, 13.1)));
  if (op <= 0) return null;
  const T = coldTemp(t);
  const over = T > LIMIT;
  const plot = { x: r.x + 14 * k, y: r.y + 62 * k, w: r.w - 28 * k, h: r.h - 76 * k };
  const t0 = 4.2;
  const t1 = 13;
  const yOf = (v: number) => plot.y + plot.h - ((v - 2) / 9) * plot.h;
  const xOf = (tt: number) => plot.x + ((tt - t0) / (t1 - t0)) * plot.w;
  const end = Math.min(t, t1);
  const d: string[] = [];
  for (let tt = t0; tt <= end; tt += 0.06) d.push(`${d.length ? 'L' : 'M'}${xOf(tt).toFixed(1)},${yOf(coldTemp(tt)).toFixed(1)}`);
  if (end > t0) d.push(`L${xOf(end).toFixed(1)},${yOf(coldTemp(end)).toFixed(1)}`);
  const ly = yOf(LIMIT);
  return (
    <Card r={r} opacity={op} dy={(1 - inP) * 14}>
      <text x={r.x + 14 * k} y={r.y + 21 * k} fontSize={10 * k} fontFamily={MONO} fill={MUTE} letterSpacing={0.4}>
        COLD ROOM · T-01
      </text>
      <circle cx={r.x + r.w - 16 * k} cy={r.y + 17.5 * k} r={3.2 * k} fill={over ? RED : OK} />
      <Odo value={T} x={r.x + 13 * k} y={r.y + 50 * k} size={24 * k} fill={over ? RED : INK} />
      <text x={r.x + 13 * k + odoWidth(T, 1, 24 * k) + 3 * k} y={r.y + 50 * k} fontSize={14 * k} fontFamily={SANS} fill={MUTE}>
        °C
      </text>
      <clipPath id="twin-below">
        <rect x={plot.x - 2} y={ly} width={plot.w + 4} height={plot.h + 10} />
      </clipPath>
      <clipPath id="twin-above">
        <rect x={plot.x - 2} y={plot.y - 10} width={plot.w + 4} height={ly - plot.y + 10} />
      </clipPath>
      <line x1={plot.x} y1={ly} x2={plot.x + plot.w} y2={ly} stroke={RED} strokeOpacity={0.7} strokeDasharray="3 3" strokeWidth={1} />
      <text x={plot.x + plot.w} y={ly - 4 * k} fontSize={9 * k} fontFamily={MONO} fill={RED} textAnchor="end" opacity={0.85}>
        limit 8.0°C
      </text>
      <path d={d.join('')} fill="none" stroke={BLUE} strokeWidth={1.6 * k} strokeLinejoin="round" clipPath="url(#twin-below)" />
      <path d={d.join('')} fill="none" stroke={RED} strokeWidth={1.6 * k} strokeLinejoin="round" clipPath="url(#twin-above)" />
      {end > t0 && <circle cx={xOf(end)} cy={yOf(coldTemp(end))} r={2.8 * k} fill={over ? RED : BLUE} />}
    </Card>
  );
}

/* ───────── SOP checklist, with the filmstrip that becomes evidence ───────── */

function Checklist({ t, r, k }: { t: number; r: Rect; k: number }) {
  const inP = backOut(seg(t, 29.5, 30.05));
  const op = Math.min(seg(t, 29.5, 29.8), 1 - smooth(seg(t, 36.6, 37.1)));
  if (op <= 0) return null;
  const rowH = 21 * k;
  const top = r.y + 40 * k;
  const chip = { x: r.x + r.w - 82 * k, y: r.y + 9 * k, w: 70 * k, h: 20 * k };
  const evidence = t >= 35.75;
  const chipPop = backOut(seg(t, 35.75, 36.1));
  const rows = SOP_STEPS.map((s, i) => {
    const y = top + i * rowH;
    const active = t >= s.at - 0.15 && t < s.at + 0.5 && !s.skipped;
    const done = !s.skipped && t >= s.at + 0.35;
    const tick = seg(t, s.at + 0.3, s.at + 0.6);
    const skip = s.skipped && t >= SOP_SKIP_SEEN;
    const shake = skip ? Math.sin((t - SOP_SKIP_SEEN) * 55) * 3.5 * k * (1 - seg(t, SOP_SKIP_SEEN, SOP_SKIP_SEEN + 0.5)) : 0;
    const box = { x: r.x + 14 * k, y: y + 4 * k, s: 12 * k };
    return (
      <g key={s.label} transform={`translate(${shake} 0)`}>
        {(active || skip) && <rect x={r.x + 6 * k} y={y} width={r.w - 12 * k} height={rowH - 2} rx={6} fill={skip ? 'var(--twin-red-soft)' : 'var(--twin-blue-soft)'} />}
        <rect x={box.x} y={box.y} width={box.s} height={box.s} rx={3} fill="none" stroke={skip ? RED : done ? BLUE : FAINT} strokeWidth={1.2} />
        {done && (
          <path d={`M${box.x + 2.6 * k},${box.y + 6.4 * k} l${2.8 * k},${2.8 * k} l${4.6 * k},${-5.6 * k}`} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - tick} fill="none" stroke={BLUE} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
        )}
        {skip && (
          <path d={`M${box.x + 3 * k},${box.y + 3 * k} l${6 * k},${6 * k} M${box.x + 9 * k},${box.y + 3 * k} l${-6 * k},${6 * k}`} stroke={RED} strokeWidth={1.6} strokeLinecap="round" />
        )}
        <text x={r.x + 34 * k} y={y + 14 * k} fontSize={11.5 * k} fontFamily={SANS} fill={skip ? RED : done || active ? INK : MUTE} fontWeight={skip ? 600 : 400}>
          {i + 1}. {s.label}
          {skip ? ' · skipped' : ''}
        </text>
      </g>
    );
  });

  // Four frames of the moment, compressed into one clip that flies into the chip.
  const film: ReactElement[] = [];
  const fy = top + SOP_STEPS.length * rowH + 8 * k;
  const fw = 42 * k;
  const fh = 30 * k;
  const squeeze = easeOut(seg(t, 35.0, 35.35));
  const fly = easeOut(seg(t, 35.35, 35.8));
  if (t >= 34.4 && t < 35.85) {
    for (let i = 0; i < 4; i++) {
      const appear = backOut(seg(t, 34.4 + i * 0.1, 34.7 + i * 0.1));
      if (appear <= 0) continue;
      const x0 = r.x + 14 * k + i * (fw + 6 * k);
      const xs = lerp(x0, r.x + 14 * k + 1.5 * (fw + 6 * k), squeeze);
      const x = lerp(xs, chip.x + chip.w / 2 - fw / 2, fly);
      const y = lerp(fy, chip.y - fh / 2 + chip.h / 2, fly);
      const sc = appear * lerp(1, 0.35, fly);
      film.push(
        <g key={i} transform={`translate(${x + fw / 2} ${y + fh / 2}) scale(${sc}) translate(${-fw / 2} ${-fh / 2})`} opacity={1 - fly * 0.6}>
          <rect width={fw} height={fh} rx={4} fill="var(--twin-floor)" stroke={INK} strokeOpacity={0.5} strokeWidth={1} />
          <circle cx={fw * (0.42 + i * 0.05)} cy={fh * 0.34} r={3 * k} fill="none" stroke={INK} strokeWidth={1} />
          <rect x={fw * (0.42 + i * 0.05) - 3.5 * k} y={fh * 0.46} width={7 * k} height={10 * k} rx={2} fill="none" stroke={INK} strokeWidth={1} />
          <line x1={fw * 0.1} y1={fh * 0.86} x2={fw * 0.9} y2={fh * 0.86} stroke={INK} strokeOpacity={0.4} />
        </g>
      );
    }
  }
  return (
    <Card r={r} opacity={op} dy={(1 - inP) * 14}>
      <text x={r.x + 14 * k} y={r.y + 23 * k} fontSize={11.5 * k} fontFamily={SANS} fontWeight={600} fill={INK}>
        SOP-114 · gasket fit
      </text>
      <g transform={`translate(${chip.x + chip.w / 2} ${chip.y + chip.h / 2}) scale(${evidence ? 0.85 + 0.15 * chipPop : 1}) translate(${-chip.x - chip.w / 2} ${-chip.y - chip.h / 2})`}>
        <rect x={chip.x} y={chip.y} width={chip.w} height={chip.h} rx={chip.h / 2} fill={evidence ? 'var(--twin-red-soft)' : 'none'} stroke={evidence ? RED : FAINT} />
        <text x={chip.x + chip.w / 2} y={chip.y + 13.5 * k} textAnchor="middle" fontSize={9.5 * k} fontFamily={MONO} fill={evidence ? RED : MUTE}>
          {evidence ? 'Evidence 1' : 'Evidence 0'}
        </text>
      </g>
      {rows}
      {film}
    </Card>
  );
}

/* ───────── Detection boxes on the three operators ───────── */

function Detections({ t, view, k }: { t: number; view: View; k: number }) {
  const alpha = win(t, 21.7, 28.9, 0.3, 0.6);
  if (alpha <= 0) return null;
  const out: ReactElement[] = [];
  STATIONS.forEach((st, i) => {
    const t0 = 21.9 + i * 0.45;
    const br = seg(t, t0, t0 + 0.35);
    if (br <= 0) return;
    const full = seg(t, t0 + 0.35, t0 + 0.65);
    const conf = (i === 2 ? 0.94 : 0.97) * easeOut(seg(t, t0 + 0.4, t0 + 1.3));
    const [bx, by] = view.at(st.x, OPERATOR_Y, 0);
    const [, ty] = view.at(st.x, OPERATOR_Y, 1.85);
    const h = by - ty + 8;
    const w = h * 0.62;
    const x = bx - w / 2;
    const y = ty - 4;
    const miss = i === 2 && t >= 24.6;
    const col = miss ? RED : BLUE;
    const c = Math.min(w, h) * 0.28 * br;
    const corners = [
      `M${x},${y + c} V${y} H${x + c}`,
      `M${x + w - c},${y} H${x + w} V${y + c}`,
      `M${x + w},${y + h - c} V${y + h} H${x + w - c}`,
      `M${x + c},${y + h} H${x} V${y + h - c}`,
    ];
    const icons = seg(t, t0 + 1.1, t0 + 1.35);
    const flash = miss ? (Math.floor((t - 24.6) * 6) % 2 === 0 || t > 25.6 ? 1 : 0.25) : 1;
    out.push(
      <g key={st.id}>
        <path d={corners.join(' ')} fill="none" stroke={col} strokeWidth={1.8} strokeLinecap="round" />
        <rect x={x} y={y} width={w} height={h} fill={miss ? RED : 'none'} fillOpacity={0.06} stroke={col} strokeWidth={1} opacity={full} />
        <g opacity={full}>
          <rect x={x} y={y - 17 * k} width={(miss ? 92 : 76) * k} height={15 * k} rx={3} fill={col} />
          <text x={x + 5 * k} y={y - 6 * k} fontSize={9.5 * k} fontFamily={MONO} fill="var(--twin-on-accent)" style={tnum}>
            {miss ? 'helmet missing' : `person ${conf.toFixed(2)}`}
          </text>
        </g>
        <g opacity={icons} transform={`translate(${x + w + 4 * k} ${y + 2})`}>
          <g opacity={i === 2 ? flash : 1}>
            <rect width={16 * k} height={16 * k} rx={4} fill={CARD} stroke={i === 2 && miss ? RED : FAINT} />
            <path d={`M${3.5 * k},${10.5 * k} A${4.5 * k},${4.5 * k} 0 0 1 ${12.5 * k},${10.5 * k} Z`} fill="none" stroke={i === 2 && miss ? RED : INK} strokeWidth={1.1} />
            {i === 2 && miss && <path d={`M${3 * k},${3 * k} L${13 * k},${13 * k}`} stroke={RED} strokeWidth={1.4} />}
          </g>
          <g transform={`translate(0 ${19 * k})`}>
            <rect width={16 * k} height={16 * k} rx={4} fill={CARD} stroke={FAINT} />
            <path d={`M${5 * k},${3.5 * k} L${8 * k},${6 * k} L${11 * k},${3.5 * k} L${12 * k},${12.5 * k} H${4 * k} Z`} fill="none" stroke={INK} strokeWidth={1.1} strokeLinejoin="round" />
          </g>
        </g>
      </g>
    );
  });
  return <g opacity={alpha}>{out}</g>;
}

/* ───────── The phone ───────── */

function Phone({ t, W, H, k }: { t: number; W: number; H: number; k: number }) {
  const a = alertAt(t) ?? alertAt(t - 0.5);
  if (!a) return null;
  const inP = backOut(seg(t, a.at, a.at + 0.55));
  // It leaves over 0.45 s and is fully gone (off-stage, opacity 0) before the
  // chapter ends, so the next camera move never starts with a phone in frame.
  const outP = easeOut(seg(t, a.until, a.until + 0.45));
  const show = inP * (1 - outP);
  if (show <= 0.001 || outP >= 1) return null;
  const shake = t > a.at + 0.35 && t < a.at + 0.8 ? Math.sin((t - a.at) * 80) * 2.6 * (1 - seg(t, a.at + 0.35, a.at + 0.8)) : 0;
  const pw = 150;
  const ph = 290;
  const x = W - pw * k - 26 + shake;
  const y = lerp(H + 10, H - 236 * k, show);
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} opacity={clamp(inP * 3) * (1 - outP)}>
      <rect x={-1} y={4} width={pw + 2} height={ph} rx={26} fill={INK} opacity={0.06} />
      <rect width={pw} height={ph} rx={24} fill={CARD} stroke={INK} strokeWidth={1.2} />
      <rect x={7} y={7} width={pw - 14} height={ph - 14} rx={18} fill="var(--twin-floor)" stroke={FAINT} />
      <rect x={pw / 2 - 18} y={13} width={36} height={8} rx={4} fill={INK} opacity={0.85} />
      <text x={20} y={46} fontSize={9} fontFamily={MONO} fill={MUTE} style={tnum}>
        09:41
      </text>
      <g transform="translate(13 58)">
        <rect width={pw - 26} height={78} rx={11} fill={CARD} stroke="var(--twin-red)" strokeOpacity={0.35} />
        <circle cx={12} cy={14} r={3.2} fill={RED} />
        <text x={21} y={17} fontSize={8} fontFamily={MONO} fill={MUTE} letterSpacing={0.4}>
          OMNI FIELD · NOW
        </text>
        <foreignObject x={8} y={22} width={pw - 42} height={54}>
          <div style={{ fontFamily: SANS, color: INK, fontSize: 10.5, lineHeight: 1.28 }}>
            <div style={{ fontWeight: 600 }}>{a.title}</div>
            <div style={{ color: MUTE, marginTop: 2 }}>{a.detail}</div>
          </div>
        </foreignObject>
      </g>
    </g>
  );
}

/* ───────── Labels that face the camera and keep out of each other's way ───────── */

function Labels({ labels, view, W, H, k, avoid }: { labels: Label[]; view: View; W: number; H: number; k: number; avoid: Rect[] }) {
  const placed: Rect[] = [...avoid];
  const out: ReactElement[] = [];
  const fs = 10 * k;
  const sorted = labels.filter((l) => l.alpha > 0.01).sort((a, b) => b.prio - a.prio);
  for (const l of sorted) {
    const [ax, ay] = view.at(...l.at);
    if (ax < -40 || ax > W + 40 || ay < 56 || ay > H + 20) continue;
    const w = l.text.length * fs * 0.6 + 14 * k;
    const h = 18 * k;
    let r: Rect = { x: clamp(ax - w / 2, 6, W - w - 6), y: ay - h - 8 * k, w, h };
    for (let tries = 0; tries < 6 && placed.some((p) => hit(p, r)); tries++) {
      r = { ...r, y: tries < 3 ? r.y - (h + 3) : ay + 8 * k + (tries - 3) * (h + 3) };
    }
    if (r.y < 62) r.y = 62;
    placed.push(r);
    const col = l.tone === 'alert' ? RED : l.tone === 'ok' ? OK : l.tone === 'signal' ? BLUE : INK;
    const bg = l.tone === 'alert' ? 'var(--twin-red-soft)' : CARD;
    const dy = (1 - l.alpha) * 5;
    const bottom = r.y + r.h;
    out.push(
      <g key={l.key} opacity={l.alpha} transform={`translate(0 ${dy})`}>
        <line x1={ax} y1={ay} x2={clamp(ax, r.x + 4, r.x + r.w - 4)} y2={ay < r.y ? r.y : bottom} stroke={col} strokeOpacity={0.5} strokeWidth={1} />
        <circle cx={ax} cy={ay} r={2} fill={col} />
        <rect x={r.x} y={r.y} width={r.w} height={r.h} rx={r.h / 2} fill={bg} stroke={col} strokeOpacity={0.35} />
        <text x={r.x + r.w / 2} y={r.y + 12.6 * k} textAnchor="middle" fontSize={fs} fontFamily={MONO} fill={col} style={tnum}>
          {l.text}
        </text>
      </g>
    );
  }
  return <g>{out}</g>;
}

/* ───────── The whole overlay ───────── */

let enterTime: number | null = null;
function zoneEntry() {
  if (enterTime === null) {
    enterTime = 41;
    for (let tt = 39; tt < 42; tt += 0.01)
      if (intruderInZone(tt)) {
        enterTime = tt;
        break;
      }
  }
  return enterTime;
}

export function Overlay({ t, view, labels, W, H, compact, showPhone }: { t: number; view: View; labels: Label[]; W: number; H: number; compact: boolean; showPhone: boolean }) {
  const k = compact ? 1.45 : 1.15;
  const chart: Rect = compact ? { x: 12, y: H - 152 * k + 40, w: 210 * k, h: 140 * k } : { x: 18, y: 64, w: 238 * k, h: 148 * k };
  // The SOP card docks top-left on desktop (the chart has gone by then), clear of station B at the centre.
  const list: Rect = compact ? { x: W - 214 * k - 10, y: H - 234 * k + 40, w: 214 * k, h: 236 * k } : { x: 18, y: 64, w: 240 * k, h: 232 * k };
  if (compact) chart.y = H - chart.h - 58;
  if (compact) list.y = H - list.h - 58;
  const avoid: Rect[] = [];
  if (win(t, 4.0, 13.1) > 0) avoid.push(chart);
  if (win(t, 29.5, 37.1) > 0) avoid.push(list);
  if (showPhone && alertAt(t)) avoid.push({ x: W - 210, y: H - 280, w: 210, h: 280 });

  const camMode = win(t, 21.5, 28.9, 0.6, 0.6);
  const tc = zoneEntry();
  const flash = t >= tc && t < tc + 0.5 ? 0.55 * (1 - seg(t, tc, tc + 0.45)) : 0;
  const capture = win(t, tc, 42.8, 0.15, 0.4);
  const iz = intruder(t);
  const outro = win(t, 43.5, 45.95, 0.4, 0.5);
  // Linear, so every counter steps through each whole number and they all land together.
  const count = seg(t, 43.6, 45.0);

  let capBox: ReactElement | null = null;
  if (capture > 0) {
    const [bx, by] = view.at(iz.at[0], iz.at[1], 0);
    const [, ty] = view.at(iz.at[0], iz.at[1], 1.85);
    const h = by - ty + 10;
    const w = h * 0.66;
    const x = bx - w / 2;
    const y = ty - 5;
    capBox = (
      <g opacity={capture}>
        <rect x={x} y={y} width={w} height={h} fill="none" stroke={RED} strokeWidth={1.6} />
        <rect x={x} y={y - 17 * k} width={98 * k} height={15 * k} rx={3} fill={RED} />
        <text x={x + 5 * k} y={y - 6 * k} fontSize={9.5 * k} fontFamily={MONO} fill="var(--twin-on-accent)">
          frame captured
        </text>
      </g>
    );
  }

  return (
    <g>
      <Labels labels={labels} view={view} W={W} H={H} k={k} avoid={avoid} />
      <Detections t={t} view={view} k={k} />
      {capBox}
      <ChartCard t={t} r={chart} k={k} />
      <Checklist t={t} r={list} k={k} />
      <StationBracket t={t} view={view} k={k} compact={compact} />
      {camMode > 0 && (
        <g opacity={camMode}>
          <rect x={18} y={64} width={150 * k} height={22 * k} rx={11 * k} fill={CARD} stroke={FAINT} />
          <circle cx={18 + 13 * k} cy={64 + 11 * k} r={3.4 * k} fill={RED} opacity={0.5 + 0.5 * Math.sin(t * 5)} />
          <text x={18 + 22 * k} y={64 + 15 * k} fontSize={10 * k} fontFamily={MONO} fill={INK}>
            Camera 04 · line 2
          </text>
        </g>
      )}
      {outro > 0 && (
        <g opacity={outro} transform={`translate(${W / 2} ${H - 30 * k}) translate(0 ${(1 - outro) * 8})`}>
          <rect x={-(compact ? 262 : 250)} y={-17 * k} width={compact ? 524 : 500} height={30 * k} rx={15 * k} fill={CARD} stroke={FAINT} />
          <OutroCount count={count} k={k} compact={compact} />
        </g>
      )}
      {showPhone && <Phone t={t} W={W} H={H} k={k} />}
      {flash > 0 && <rect x={0} y={0} width={W} height={H} fill="var(--twin-flash)" opacity={flash} />}
    </g>
  );
}

function OutroCount({ count, k, compact }: { count: number; k: number; compact: boolean }) {
  const parts = [
    { n: 4, label: 'zones' },
    { n: 12, label: 'sensors' },
    { n: 3, label: 'cameras' },
    { n: 0, label: 'open alerts' },
  ];
  const fs = (compact ? 9.5 : 11) * k;
  let x = compact ? -244 : -226;
  const out: ReactElement[] = [];
  parts.forEach((p, i) => {
    const v = p.n * count;
    const digits = p.n >= 10 ? 2 : 1;
    out.push(<Odo key={`n${i}`} value={v} decimals={0} minDigits={digits} x={x} y={3 * k} size={fs} fill={p.label === 'open alerts' ? OK : INK} />);
    x += digits * fs * 0.62 + 4;
    const text = `${p.label}${i < parts.length - 1 ? '  ·  ' : ''}`;
    out.push(
      <text key={`l${i}`} x={x} y={3 * k} fontSize={fs} fontFamily={MONO} fill={MUTE} xmlSpace="preserve">
        {text}
      </text>
    );
    x += text.length * fs * 0.6 + 4;
  });
  return <g>{out}</g>;
}

/** Corner brackets and a tab that name station B while its SOP is being checked. */
function StationBracket({ t, view, k, compact }: { t: number; view: View; k: number; compact: boolean }) {
  const a = win(t, 29.4, 37.1, 0.4, 0.4);
  if (a <= 0.01) return null;
  const corners = [13.3, 14.9].flatMap((x) => [16.6, 18.3].flatMap((y) => [0, 1.9].map((z) => view.at(x, y, z))));
  const xs = corners.map((c) => c[0]);
  const ys = corners.map((c) => c[1]);
  const pad = 6;
  const x0 = Math.min(...xs) - pad;
  const x1 = Math.max(...xs) + pad;
  const y0 = Math.min(...ys) - pad;
  const y1 = Math.max(...ys) + pad;
  const arm = Math.min(18 * k, (x1 - x0) / 4);
  const grow = smooth(seg(t, 29.4, 29.9));
  const c = (x: number, y: number, dx: number, dy: number) => `M${x + dx * arm * grow},${y} L${x},${y} L${x},${y + dy * arm * grow}`;
  const label = 'station B';
  const tw = (label.length * 6.1 + 12) * k;
  return (
    <g opacity={a}>
      <path d={[c(x0, y0, 1, 1), c(x1, y0, -1, 1), c(x0, y1, 1, -1), c(x1, y1, -1, -1)].join(' ')} fill="none" stroke={BLUE} strokeWidth={1.8} strokeLinecap="round" />
      {/* On phones the frame's top bar is close, so the tab sits beside the bracket instead of above it. */}
      <rect x={compact ? x1 + 6 : x0} y={compact ? y0 : y0 - 20 * k} width={tw} height={16 * k} rx={3 * k} fill={BLUE} />
      <text x={(compact ? x1 + 6 : x0) + 6 * k} y={compact ? y0 + 11.6 * k : y0 - 8.4 * k} fontSize={10 * k} fontFamily={MONO} fill="var(--twin-on-accent)">
        {label}
      </text>
    </g>
  );
}
