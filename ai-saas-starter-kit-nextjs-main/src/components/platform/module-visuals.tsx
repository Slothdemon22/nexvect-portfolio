'use client';

/* The four module visuals. Each is a pure function of its card's clock:
   `seq` (seconds into the enter sequence) and `idle` (seconds of calm loop). */

import { useState } from 'react';
import { backOut, C, clamp, easeInOut, easeOut, lerp, seg } from './use-card-clock';

type P = { x: number; y: number };
const W = 640;
const H = 400;

function Label({ x, y, text, tone = 'blue', filled = false, opacity = 1 }: { x: number; y: number; text: string; tone?: 'blue' | 'red' | 'ink'; filled?: boolean; opacity?: number }) {
  const color = tone === 'red' ? C.red : tone === 'ink' ? C.ink : C.blue;
  const w = text.length * 7.2 + 12;
  return (
    <g opacity={opacity}>
      <rect x={x} y={y} width={w} height={19} rx={4} fill={filled ? color : C.card} stroke={color} strokeOpacity={filled ? 1 : 0.45} />
      <text x={x + 6} y={y + 13.5} fontSize={12} fontFamily={C.mono} fontWeight={600} fill={filled ? 'var(--twin-on-accent)' : color}>
        {text}
      </text>
    </g>
  );
}

function along(path: P[], d: number, closed = true): P {
  const pts = closed ? [...path, path[0]] : path;
  let total = 0;
  const lens: number[] = [];
  for (let i = 1; i < pts.length; i++) {
    const l = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    lens.push(l);
    total += l;
  }
  let r = closed ? ((d % total) + total) % total : clamp(d, 0, total);
  for (let i = 0; i < lens.length; i++) {
    if (r <= lens[i]) {
      const q = lens[i] ? r / lens[i] : 0;
      return { x: lerp(pts[i].x, pts[i + 1].x, q), y: lerp(pts[i].y, pts[i + 1].y, q) };
    }
    r -= lens[i];
  }
  return pts[pts.length - 1];
}

/* ───────── 1 · Live map · all tags ───────── */

const ROOMS = [
  { name: 'Receiving', x: 24, y: 40, w: 140, h: 130 },
  { name: 'Production', x: 164, y: 40, w: 270, h: 196 },
  { name: 'Warehouse', x: 24, y: 170, w: 140, h: 188 },
  { name: 'Cold room', x: 164, y: 236, w: 124, h: 122 },
  { name: 'Dispatch', x: 288, y: 236, w: 146, h: 122 },
];
const GWS: P[] = [
  { x: 94, y: 104 },
  { x: 250, y: 120 },
  { x: 372, y: 150 },
  { x: 94, y: 268 },
  { x: 226, y: 300 },
  { x: 362, y: 300 },
];
type MovingTag = { id: string; kind: 'worker' | 'asset'; path: P[]; speed: number };
const MOVING: MovingTag[] = [
  { id: 'W-014', kind: 'worker', path: [{ x: 208, y: 86 }, { x: 300, y: 96 }, { x: 392, y: 170 }, { x: 330, y: 206 }, { x: 236, y: 156 }], speed: 22 },
  { id: 'A-207', kind: 'asset', path: [{ x: 60, y: 318 }, { x: 130, y: 300 }, { x: 140, y: 232 }, { x: 96, y: 196 }, { x: 58, y: 256 }], speed: 18 },
  { id: 'A-112', kind: 'asset', path: [{ x: 322, y: 268 }, { x: 404, y: 296 }, { x: 404, y: 332 }, { x: 330, y: 330 }], speed: 14 },
  { id: 'W-021', kind: 'worker', path: [{ x: 62, y: 232 }, { x: 98, y: 186 }, { x: 150, y: 108 }, { x: 110, y: 70 }, { x: 70, y: 120 }], speed: 20 },
];
const STILL_TAGS: { kind: 'worker' | 'asset' | 'env'; x: number; y: number }[] = [
  { kind: 'asset', x: 58, y: 70 },
  { kind: 'asset', x: 296, y: 180 },
  { kind: 'worker', x: 396, y: 210 },
  { kind: 'env', x: 400, y: 62 },
  { kind: 'env', x: 44, y: 186 },
];
/** E-03 is the line 2 machine's sensor, in Production (the same sensor the hero film shows running hot). */
const E03 = { x: 186, y: 212 };

const roomOf = (p: P) => ROOMS.find((r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h)?.name ?? 'Aisle';
const rssiOf = (p: P) => Math.round(-42 - Math.min(...GWS.map((g) => Math.hypot(g.x - p.x, g.y - p.y))) / 3.2);

function TagMark({ kind, x, y, color = C.blue, s = 1 }: { kind: 'worker' | 'asset' | 'env'; x: number; y: number; color?: string; s?: number }) {
  if (kind === 'worker') return <circle cx={x} cy={y} r={5 * s} fill={color} />;
  if (kind === 'asset') return <rect x={x - 4.5 * s} y={y - 4.5 * s} width={9 * s} height={9 * s} fill={C.card} stroke={color} strokeWidth={2} />;
  return <path d={`M${x},${y - 6 * s} L${x + 6 * s},${y + 5 * s} H${x - 6 * s} Z`} fill={color} />;
}

export const LIVEMAP_DURATION = 3;

export function LiveMap({ seq, idle, hovered }: { seq: number; idle: number; hovered: boolean }) {
  const [hl, setHl] = useState<string | null>(null);
  const tagAt = (m: MovingTag) => along(m.path, idle * m.speed);
  const drop = (i: number) => backOut(seg(seq, 1.4 + i * 0.08, 1.8 + i * 0.08));
  const rows = [
    ...MOVING.slice(0, 3).map((m) => {
      const p = tagAt(m);
      return { id: m.id, kind: m.kind === 'worker' ? 'worker tag' : 'asset tag', zone: roomOf(p), value: `${rssiOf(p)} dBm`, alert: false };
    }),
    { id: 'E-03', kind: 'env sensor', zone: 'Production', value: '38.2°C', alert: true },
  ];
  void hovered;
  return (
    <div className="grid sm:grid-cols-[1fr_11rem]">
      <svg viewBox="0 0 450 400" className="block h-auto w-full" aria-hidden>
        <rect width={450} height={400} fill={C.ground} />
        {GWS.map((g, i) => {
          const a = seg(seq, 1.0 + i * 0.08, 1.4 + i * 0.08);
          const rip = seg(seq, 1.2 + i * 0.08, 2.0 + i * 0.08);
          return (
            <g key={`c${i}`}>
              <circle cx={g.x} cy={g.y} r={66} fill={C.blue} fillOpacity={0.045 * a} stroke={C.blue} strokeOpacity={0.16 * a} />
              {rip > 0 && rip < 1 && <circle cx={g.x} cy={g.y} r={8 + rip * 40} fill="none" stroke={C.blue} strokeWidth={1} opacity={1 - rip} />}
            </g>
          );
        })}
        {ROOMS.map((r, i) => {
          const fill = seg(seq, 0.45 + i * 0.16, 0.8 + i * 0.16);
          return (
            <g key={r.name}>
              <rect x={r.x} y={r.y} width={r.w} height={r.h} fill={C.blueSoft} opacity={fill * 0.7} />
              <rect x={r.x} y={r.y} width={r.w} height={r.h} fill="none" stroke={C.line} strokeWidth={1.25} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - seg(seq, 0, 0.8)} />
              <text x={r.x + 8} y={r.y + 17} fontSize={11} fontFamily={C.mono} fill={C.mute} opacity={fill}>
                {r.name}
              </text>
            </g>
          );
        })}
        {GWS.map((g, i) => {
          const a = backOut(seg(seq, 1.0 + i * 0.08, 1.4 + i * 0.08));
          return a > 0 ? <rect key={`g${i}`} x={g.x - 5} y={g.y - 5} width={10} height={10} transform={`rotate(45 ${g.x} ${g.y}) scale(1)`} fill={C.ground} stroke={C.ink} strokeWidth={1.5} opacity={Math.min(1, a)} /> : null;
        })}
        {STILL_TAGS.map((t, i) => {
          const d = drop(i);
          return d > 0 ? <g key={`s${i}`} transform={`translate(0 ${(1 - d) * -10})`} opacity={Math.min(1, d * 1.4)}><TagMark kind={t.kind} x={t.x} y={t.y} /></g> : null;
        })}
        {/* moving tags with fading breadcrumbs */}
        {MOVING.map((m, i) => {
          const d = drop(i + 5);
          if (d <= 0) return null;
          const p = tagAt(m);
          const sel = m.id === 'A-207' || hl === m.id;
          const crumbs = seq >= LIVEMAP_DURATION
            ? Array.from({ length: 7 }, (_, k) => {
                const q = along(m.path, (Math.floor(idle / 0.4) * 0.4 - (k + 1) * 0.4) * m.speed);
                return <circle key={k} cx={q.x} cy={q.y} r={1.8} fill={C.blue} opacity={(1 - (k + 1) / 8) * 0.55} />;
              })
            : null;
          return (
            <g key={m.id} transform={`translate(0 ${(1 - d) * -10})`} opacity={Math.min(1, d * 1.4)} onPointerEnter={() => setHl(m.id)} onPointerLeave={() => setHl(null)}>
              {crumbs}
              <TagMark kind={m.kind} x={p.x} y={p.y} s={sel ? 1.15 : 1} />
              {sel && <circle cx={p.x} cy={p.y} r={10} fill="none" stroke={C.blue} strokeWidth={1.4} />}
              {sel && <Label x={p.x + 12} y={p.y - 24} text={m.id} filled={hl === m.id || m.id === 'A-207'} />}
            </g>
          );
        })}
        {(() => {
          const d = drop(9);
          if (d <= 0) return null;
          const pulse = (idle * 0.9) % 1;
          return (
            <g transform={`translate(0 ${(1 - d) * -10})`} opacity={Math.min(1, d * 1.4)} onPointerEnter={() => setHl('E-03')} onPointerLeave={() => setHl(null)}>
              <TagMark kind="env" x={E03.x} y={E03.y} color={C.red} />
              {seq >= LIVEMAP_DURATION && <circle cx={E03.x} cy={E03.y} r={7 + pulse * 10} fill="none" stroke={C.red} strokeWidth={1.2} opacity={1 - pulse} />}
              {hl === 'E-03' && <circle cx={E03.x} cy={E03.y} r={11} fill="none" stroke={C.red} strokeWidth={1.4} />}
              <Label x={E03.x + 12} y={E03.y - 10} text="E-03 38.2°C" tone="red" filled />
            </g>
          );
        })()}
      </svg>
      {/* telemetry: beside the map on wider cards, under it on phones */}
      <div className="border-t border-steel px-3.5 py-2 font-mono text-[0.6875rem] sm:border-t-0 sm:border-l" style={{ opacity: seg(seq, 1.8, 2.5) }}>
        <p className="flex justify-between pb-1 font-semibold text-ink">
          <span>telemetry</span>
          <span className="font-normal text-mute">live</span>
        </p>
        {rows.map((r) => (
          <div
            key={r.id}
            onPointerEnter={() => setHl(r.id)}
            onPointerLeave={() => setHl(null)}
            className="-mx-1.5 border-t border-steel px-1.5 py-1.5 transition-colors"
            style={{ background: hl === r.id || (r.id === 'A-207' && !hl) ? 'var(--twin-blue-soft)' : undefined }}
          >
            <p className="flex justify-between">
              <span className="font-semibold" style={{ color: r.alert ? C.red : C.blue }}>
                {r.id}
              </span>
              <span className="text-mute">{r.kind}</span>
            </p>
            <p className="flex justify-between tabular-nums">
              <span className="text-ink">{r.zone}</span>
              <span style={{ color: r.alert ? C.red : C.ink }}>{r.value}</span>
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ───────── 2 · Floor · line 2 · last 60 min ───────── */

const COLS = 13;
const ROWS_N = 7;
const CELL = 44;
const OX = 34;
const OY = 46;
function heat(c: number, r: number) {
  const g = (cx: number, cy: number, s: number) => Math.exp(-((c - cx) ** 2 + (r - cy) ** 2) / s);
  return { ok: Math.min(1, g(2.2, 3, 3.2) * 0.75 + g(10.2, 3.6, 4.5) * 0.6 + g(6, 5.6, 5) * 0.3), alert: g(6.3, 2.7, 2.4) };
}
export const HEATMAP_DURATION = 4.4;

export function Heatmap({ seq, idle }: { seq: number; idle: number }) {
  const sweep = easeInOut(seg(seq, 0.3, 3.3));
  const done = seq >= HEATMAP_DURATION;
  // After the first pass the playhead keeps sweeping slowly, once every 9 s.
  const play = done ? ((idle / 9) % 1) : sweep;
  const px = OX + play * COLS * CELL;
  const filledTo = done ? COLS : sweep * COLS;
  const cells = [];
  let redShown = false;
  for (let r = 0; r < ROWS_N; r++) {
    for (let c = 0; c < COLS; c++) {
      const f = clamp(filledTo - c);
      if (f <= 0) continue;
      const v = heat(c, r);
      const hot = v.alert > 0.22;
      if (hot && f >= 1) redShown = true;
      const breathe = hot && done ? 0.08 * Math.sin(idle * 2.2) : 0;
      const shimmer = done ? 0.03 * Math.sin(idle * 0.8 + c * 0.7 + r) : 0;
      const o = hot ? 0.15 + v.alert * 0.75 + breathe : 0.03 + v.ok * 0.6 + shimmer;
      cells.push(<rect key={`${c}-${r}`} x={OX + c * CELL + 1.5} y={OY + r * CELL + 1.5} width={CELL - 3} height={CELL - 3} fill={hot ? C.red : C.blue} fillOpacity={Number((clamp(o) * easeOut(f)).toFixed(3))} />);
    }
  }
  const labelPop = redShown ? backOut(seg(seq, 1.95, 2.35)) : 0;
  const legend = easeInOut(seg(seq, 3.3, 4.1));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" aria-hidden>
      <rect width={W} height={H} fill={C.ground} />
      {cells}
      <rect x={OX} y={OY} width={COLS * CELL} height={ROWS_N * CELL} fill="none" stroke={C.line} strokeWidth={1.5} />
      <rect x={OX + 30} y={OY + 3 * CELL + 10} width={COLS * CELL - 60} height={24} fill={C.card} stroke={C.line} />
      {['A', 'B', 'C', 'D'].map((s, i) => {
        const x = OX + 66 + i * 148;
        return (
          <g key={s}>
            <rect x={x} y={OY + 2 * CELL - 4} width={56} height={40} fill="none" stroke={C.line} />
            <text x={x + 28} y={OY + 2 * CELL + 21} textAnchor="middle" fontSize={13} fontFamily={C.mono} fill={C.ink}>
              {s}
            </text>
          </g>
        );
      })}
      {/* playhead */}
      {(seq > 0.3 || done) && (
        <g opacity={done ? 0.55 : 1}>
          <line x1={px} y1={OY - 6} x2={px} y2={OY + ROWS_N * CELL + 6} stroke={C.deep} strokeWidth={1.4} />
          <text x={px} y={OY - 10} textAnchor="middle" fontSize={10} fontFamily={C.mono} fill={C.deep}>
            -{Math.round(60 - play * 60)} min
          </text>
        </g>
      )}
      {labelPop > 0 && (
        <g transform={`translate(${OX + 7.4 * CELL} ${OY + 0.45 * CELL + 10}) scale(${labelPop}) translate(${-(OX + 7.4 * CELL)} ${-(OY + 0.45 * CELL + 10)})`}>
          <Label x={OX + 6.2 * CELL + 30} y={OY + 0.45 * CELL} text="station B queue building" tone="red" filled />
        </g>
      )}
      <Label x={OX + 16} y={OY + 0.45 * CELL} text="station A steady" opacity={seg(seq, 1.0, 1.4)} />
      <g>
        <text x={OX} y={382} fontSize={11.5} fontFamily={C.mono} fill={C.mute}>
          less time
        </text>
        <clipPath id="heat-legend">
          <rect x={OX + 76} y={370} width={legend * 112} height={16} />
        </clipPath>
        <g clipPath="url(#heat-legend)">
          {[0.12, 0.28, 0.45, 0.62].map((o, i) => (
            <rect key={o} x={OX + 76 + i * 22} y={372} width={20} height={12} fill={C.blue} fillOpacity={o} />
          ))}
          <rect x={OX + 76 + 4 * 22} y={372} width={20} height={12} fill={C.red} fillOpacity={0.85} />
        </g>
        <text x={OX + 76 + 5 * 22 + 8} y={382} fontSize={11.5} fontFamily={C.mono} fill={C.mute}>
          more time
        </text>
      </g>
    </svg>
  );
}

/* ───────── 3 · Compliance · run record SOP-114 ───────── */

const STEPS = ['Scan part', 'Fit gasket', 'Torque bolts', 'Visual check', 'Apply label', 'Pack'];
export const SOP_DURATION = 6;

export function SopRun({ seq, idle }: { seq: number; idle: number }) {
  const fw = 88;
  const gap = 12;
  const x0 = 26;
  const done = seq >= SOP_DURATION;
  const play = seg(seq, 1.2, 4.7);
  const headX = x0 + play * (6 * (fw + gap) - gap);
  // A faint replay of the playhead every 8 s.
  const replay = done ? (idle % 8) / 3 : -1;
  const replayX = replay >= 0 && replay <= 1 ? x0 + replay * (6 * (fw + gap) - gap) : null;
  const deviationAt = 4.25;
  const devText = 'step 5 skipped, supervisor notified';
  const typed = Math.floor(seg(seq, deviationAt, deviationAt + 0.9) * devText.length);
  const evidence = easeOut(seg(seq, 5.1, 5.7));
  const verified = Math.min(5, STEPS.filter((_, i) => i !== 4 && headX >= x0 + i * (fw + gap) + fw / 2).length);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" aria-hidden>
      <rect width={W} height={H} fill={C.ground} />
      <text x={x0} y={48} fontSize={13} fontFamily={C.mono} fontWeight={600} fill={C.ink}>
        SOP-114 gasket fit
      </text>
      <text x={614} y={48} textAnchor="end" fontSize={12} fontFamily={C.mono} fill={C.mute}>
        station B  shift 2
      </text>
      <path d={`M${x0},66 H614`} stroke={C.faint} />
      <path d={`M${x0 + fw / 2},192 H${x0 + 5 * (fw + gap) + fw / 2}`} stroke={C.faint} />
      {STEPS.map((name, i) => {
        const x = x0 + i * (fw + gap);
        const appear = backOut(seg(seq, i * 0.18, i * 0.18 + 0.35));
        if (appear <= 0) return null;
        const passed = headX >= x + fw / 2;
        const tick = seg(headX, x + fw / 2, x + fw / 2 + 40);
        const skipped = i === 4 && passed;
        const shake = skipped ? Math.sin((headX - x - fw / 2) * 0.5) * 4 * (1 - seg(headX, x + fw / 2, x + fw / 2 + 30)) : 0;
        const color = skipped ? C.red : passed ? C.blue : C.faint;
        return (
          <g key={name} transform={`translate(${shake} ${(1 - Math.min(1, appear)) * 8})`} opacity={Math.min(1, appear)}>
            <rect x={x} y={92} width={fw} height={66} fill={C.card} stroke={skipped ? C.red : C.line} strokeOpacity={skipped ? 1 : 0.6} strokeWidth={skipped ? 2 : 1} strokeDasharray={skipped ? '5 4' : undefined} />
            {skipped ? (
              <text x={x + fw / 2} y={130} textAnchor="middle" fontSize={12} fontFamily={C.mono} fill={C.red}>
                missing
              </text>
            ) : (
              <g stroke={C.line} fill="none" strokeWidth={1.25}>
                <rect x={x + 30} y={122} width={28} height={18} />
                <path d={`M${x + 12},152 L${x + 30},132 M${x + 76},152 L${x + 58},132`} strokeLinecap="round" />
                <circle cx={x + 44} cy={110} r={5} />
              </g>
            )}
            <circle cx={x + fw / 2} cy={192} r={11} fill={C.card} stroke={color} strokeWidth={1.5} />
            {skipped ? (
              <path d={`M${x + fw / 2},186 v7 M${x + fw / 2},197 v1`} stroke={C.red} strokeWidth={2.5} />
            ) : (
              <path d={`M${x + fw / 2 - 5},192 l3.5,3.5 l6.5,-7.5`} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - tick} fill="none" stroke={C.blue} strokeWidth={2} />
            )}
            <text x={x + fw / 2} y={226} textAnchor="middle" fontSize={11.5} fontFamily={C.mono} fill={skipped ? C.red : C.ink}>
              {name}
            </text>
          </g>
        );
      })}
      {seq > 1.2 && !done && <line x1={headX} y1={84} x2={headX} y2={236} stroke={C.deep} strokeWidth={1.4} />}
      {replayX !== null && <line x1={replayX} y1={84} x2={replayX} y2={236} stroke={C.deep} strokeWidth={1} opacity={0.25} />}
      {[
        { k: 'Verified', v: `${verified} of 6 steps`, tone: 'ink', at: 1.2 },
        { k: 'Deviation', v: devText.slice(0, typed), tone: 'red', at: deviationAt - 0.2 },
        { k: 'Evidence', v: evidence > 0 ? 'video clip saved for every step' : '', tone: 'ink', at: 5.0 },
      ].map((r, i) => (
        <g key={r.k} opacity={seg(seq, r.at, r.at + 0.3)}>
          <path d={`M${x0},${262 + i * 40} H614`} stroke={C.faint} />
          <text x={x0} y={288 + i * 40} fontSize={12.5} fontFamily={C.mono} fill={C.mute}>
            {r.k}
          </text>
          <text x={x0 + (i === 2 ? 168 : 130)} y={288 + i * 40} fontSize={12.5} fontFamily={C.mono} fill={r.tone === 'red' ? C.red : C.ink} opacity={i === 2 ? evidence : 1}>
            {r.v}
          </text>
        </g>
      ))}
      {/* the filmstrip thumbnail slides into the evidence row */}
      {evidence > 0 && (
        <g transform={`translate(${x0 + 130 + (1 - evidence) * 60} ${355})`} opacity={evidence}>
          <rect width={30} height={18} rx={2} fill={C.blueSoft} stroke={C.ink} strokeWidth={1} />
          {[4, 12, 20].map((sx) => (
            <g key={sx}>
              <rect x={sx} y={2} width={4} height={2.5} fill={C.ink} />
              <rect x={sx} y={13.5} width={4} height={2.5} fill={C.ink} />
            </g>
          ))}
        </g>
      )}
      <path d={`M${x0},382 H614`} stroke={C.faint} />
    </svg>
  );
}

/* ───────── 4 · Site perimeter ───────── */

const CAMS = [
  { x: 60, y: 62, a: 48 },
  { x: 580, y: 62, a: 132 },
  { x: 60, y: 338, a: -38 },
  { x: 318, y: 62, a: 90 },
  { x: 580, y: 338, a: -130 },
];
const rad = (d: number) => (d * Math.PI) / 180;
function conePath(cx: number, cy: number, angle: number, spread: number, len = 96) {
  const p = (a: number) => `${(cx + Math.cos(rad(a)) * len).toFixed(1)},${(cy + Math.sin(rad(a)) * len).toFixed(1)}`;
  return `M${cx},${cy} L${p(angle - spread / 2)} A${len},${len} 0 0 1 ${p(angle + spread / 2)} Z`;
}
function inCone(p: P, cx: number, cy: number, angle: number, spread: number, len = 96) {
  const d = Math.hypot(p.x - cx, p.y - cy);
  if (d > len) return false;
  let a = (Math.atan2(p.y - cy, p.x - cx) * 180) / Math.PI - angle;
  a = ((a + 540) % 360) - 180;
  return Math.abs(a) <= spread / 2;
}
export const PERIMETER_DURATION = 3;
const INTRUDER: P[] = [
  { x: 636, y: 300 },
  { x: 606, y: 262 },
  { x: 584, y: 226 },
  { x: 546, y: 216 },
];

export function Perimeter({ seq, idle, reduced }: { seq: number; idle: number; reduced: boolean }) {
  const fence = seg(seq, 0, 1.0);
  const build = seg(seq, 0.6, 1.6);
  const spread = 34 * easeOut(seg(seq, 1.8, 2.8));
  const done = seq >= PERIMETER_DURATION;
  // Every ~10 s someone heads for gate 2; reduced motion shows the moment they cross.
  const cyc = reduced ? 6.4 : done ? idle % 10 : -1;
  const walk = cyc >= 0 ? seg(cyc, 2, 7) : -1;
  const pos = walk >= 0 && cyc < 9 ? along(INTRUDER, walk * 125, false) : null;
  const crossed = pos !== null && pos.x < 580;
  const banner = crossed ? backOut(seg(cyc, 5.7, 6.1)) : 0;
  const pan = (i: number) => (done && !reduced ? Math.sin(idle * 0.5 + i * 1.3) * 10 : 0);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" aria-hidden>
      <rect width={W} height={H} fill={C.ground} />
      <path d="M60,62 H250 M300,62 H580 V200 M580,250 V338 H400 M350,338 H60 V62" pathLength={1} strokeDasharray={`${fence} 1`} fill="none" stroke={C.line} strokeWidth={1.5} />
      <path d="M580,200 V250" stroke={C.red} strokeWidth={1.4} strokeDasharray="3 3" opacity={build} />
      {CAMS.map((c, i) => {
        const a = c.a + pan(i);
        const lit = pos && inCone(pos, c.x, c.y, a, spread);
        return spread > 0.5 ? <path key={`cone${i}`} d={conePath(c.x, c.y, a, spread)} fill={C.blue} fillOpacity={lit ? 0.22 : 0.09} stroke={C.blue} strokeOpacity={lit ? 0.6 : 0.3} /> : null;
      })}
      <g fill={C.card} stroke={C.line} opacity={build}>
        <rect x={110} y={110} width={190} height={104} pathLength={1} strokeDasharray={`${build} 1`} />
        <rect x={348} y={110} width={150} height={66} pathLength={1} strokeDasharray={`${build} 1`} />
        <rect x={110} y={250} width={110} height={54} pathLength={1} strokeDasharray={`${build} 1`} />
        <rect x={430} y={236} width={104} height={70} pathLength={1} strokeDasharray={`${build} 1`} />
      </g>
      <g fontSize={12} fontFamily={C.mono} fill={C.ink} opacity={seg(seq, 1.3, 1.7) * 0.75}>
        <text x={124} y={134}>Production hall</text>
        <text x={362} y={134}>Warehouse</text>
        <text x={124} y={274}>Offices</text>
        <text x={442} y={260}>Chemical</text>
        <text x={442} y={276}>store</text>
      </g>
      <g fontSize={11.5} fontFamily={C.mono} fill={C.mute} opacity={seg(seq, 1.3, 1.7)}>
        <text x={258} y={52}>gate 1</text>
        <text x={590} y={229}>gate 2</text>
        <text x={356} y={358}>gate 3</text>
      </g>
      {CAMS.map((c, i) => {
        const a = backOut(seg(seq, 1.4 + i * 0.1, 1.7 + i * 0.1));
        return a > 0 ? <circle key={`cam${i}`} cx={c.x} cy={c.y} r={4 * a} fill={C.blue} /> : null;
      })}
      {pos && (
        <g>
          <circle cx={pos.x} cy={pos.y} r={5} fill={crossed ? C.red : C.ink} />
          {crossed && <circle cx={pos.x} cy={pos.y} r={10} fill="none" stroke={C.red} strokeWidth={1.5} />}
        </g>
      )}
      {banner > 0 && (
        // Above the perimeter, clear of the gate labels.
        <g transform={`translate(436 26) scale(${banner}) translate(-436 -26)`}>
          <Label x={306} y={16} text="gate 2 entry outside permitted hours" tone="red" filled />
        </g>
      )}
      <Label x={430} y={312} text="restricted" tone="ink" opacity={build} />
    </svg>
  );
}
