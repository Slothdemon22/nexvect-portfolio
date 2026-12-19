/* Draws the facility for one moment of the clock, in scene units. The caller
   wraps it in the camera transform. Lines stay 1px at any zoom; fills are flat
   and come from the --twin-* theme variables, so light and dark both work. */

import type { ReactElement, ReactNode } from 'react';
import {
  CAMERAS,
  DOCK_DOORS,
  DOOR,
  FLOOR,
  FRUSTUM,
  GATEWAYS,
  LAMPS,
  LAMP_Z,
  OPERATOR_Y,
  PLAN_LINES,
  PART_H,
  ROOMS,
  SENSORS,
  SOLIDS,
  SOLID_COUNT,
  STATIONS,
  WALL_H,
  ZONE_B,
  type Solid,
} from './facility';
import { ISO_PITCH, type P2, type P3, type Projector, pts, UNIT } from './iso';
import { backOut, clamp, easeOut, lerp, rand, seg, smooth, win } from './math';
import {
  along,
  beltItems,
  coldTemp,
  doorAngle,
  e03Temp,
  E03_LIMIT,
  forklift,
  intruder,
  intruderInZone,
  LIMIT,
  robotPose,
  SIGNALS,
  sopHand,
  walkerAisle,
  walkerFront,
  type Walker,
} from './timeline';

const INK = 'var(--twin-ink)';
const LINE = 'var(--twin-line)';
const BLUE = 'var(--twin-blue)';
const RED = 'var(--twin-red)';
const OK = 'var(--twin-ok)';
const TOP = 'var(--twin-top)';
const SIDE = 'var(--twin-side)';
const SIDE2 = 'var(--twin-side-2)';
const hair = { vectorEffect: 'non-scaling-stroke' as const, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
const edge = { stroke: LINE, strokeWidth: 1, ...hair };

export type Label = { key: string; at: P3; text: string; tone?: 'ink' | 'alert' | 'ok' | 'signal'; alpha: number; prio: number };

export type WorldOut = { floor: ReactNode; objects: ReactNode; fx: ReactNode; labels: Label[]; desat: number };

type Item = { d: number; el: ReactElement };

/* ───────── Primitives ───────── */

function boxFaces(P: Projector, x: number, y: number, z: number, w: number, d: number, h: number, key: string, fills = [TOP, SIDE, SIDE2], extra?: ReactNode) {
  const p = P.p;
  const top = [p(x, y, z + h), p(x + w, y, z + h), p(x + w, y + d, z + h), p(x, y + d, z + h)];
  const front = [p(x, y + d, z), p(x + w, y + d, z), p(x + w, y + d, z + h), p(x, y + d, z + h)];
  const right = [p(x + w, y, z), p(x + w, y + d, z), p(x + w, y + d, z + h), p(x + w, y, z + h)];
  return (
    <g key={key}>
      <polygon points={pts(front)} fill={fills[1]} {...edge} />
      <polygon points={pts(right)} fill={fills[2]} {...edge} />
      <polygon points={pts(top)} fill={fills[0]} {...edge} />
      {extra}
    </g>
  );
}

const line = (P: Projector, a: P3, b: P3, props: Record<string, unknown> = {}) => {
  const [x1, y1] = P.p(...a);
  const [x2, y2] = P.p(...b);
  return <line x1={x1} y1={y1} x2={x2} y2={y2} {...edge} {...props} />;
};

const poly = (P: Projector, list: P2[], z = 0) => pts(list.map(([x, y]) => P.p(x, y, z)));

/* ───────── The building: computed once, except while it is being built ───────── */

type Build = { t: number };
const cache = new Map<string, { floor: ReactElement; back: ReactElement; solids: Item[] }>();

function solidDetail(P: Projector, s: Solid, h: number): ReactNode {
  const p = P.p;
  if (s.kind === 'rack' && h > 0.6) {
    // Shelves on the front face, posts every metre or so.
    const out: ReactElement[] = [];
    for (const z of [0.8, 1.6]) if (z < h) out.push(<line key={z} {...edge} strokeOpacity={0.6} x1={p(s.x, s.y + s.d, z)[0]} y1={p(s.x, s.y + s.d, z)[1]} x2={p(s.x + s.w, s.y + s.d, z)[0]} y2={p(s.x + s.w, s.y + s.d, z)[1]} />);
    return out;
  }
  if (s.kind === 'machine' && h > 0.5) {
    const [a, b] = [p(s.x + 0.4, s.y + s.d, 0.5 * h), p(s.x + s.w - 0.4, s.y + s.d, 0.5 * h)];
    const [c, d] = [p(s.x + 0.4, s.y + s.d, 0.85 * h), p(s.x + s.w - 0.4, s.y + s.d, 0.85 * h)];
    return <polygon points={pts([a, b, d, c])} fill="none" {...edge} strokeOpacity={0.7} />;
  }
  if (s.kind === 'belt' && h > 0.3) {
    const out: ReactElement[] = [];
    for (let k = 0.25; k < s.w; k += 0.5) {
      const [a, b] = [p(s.x + k, s.y, h), p(s.x + k, s.y + s.d, h)];
      out.push(<line key={k} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} {...edge} strokeOpacity={0.35} />);
    }
    return out;
  }
  if ((s.kind === 'pallet' || s.kind === 'crate') && h > 0.4) {
    const [a, b] = [p(s.x, s.y + s.d, h * 0.5), p(s.x + s.w, s.y + s.d, h * 0.5)];
    const [c, d] = [p(s.x + s.w, s.y, h * 0.5), p(s.x + s.w, s.y + s.d, h * 0.5)];
    return (
      <>
        <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} {...edge} strokeOpacity={0.5} />
        <line x1={c[0]} y1={c[1]} x2={d[0]} y2={d[1]} {...edge} strokeOpacity={0.5} />
      </>
    );
  }
  return null;
}

function building(P: Projector, b: Build) {
  const done = b.t >= 3 && Math.abs(P.pitch - ISO_PITCH) < 1e-6;
  const key = `${P.pitch.toFixed(2)}`;
  if (done && cache.has(key)) return cache.get(key)!;
  const p = P.p;
  const t = b.t;

  // Cold open: lines draw first, then walls rise and things pop up.
  const fillIn = smooth(seg(t, 0.8, 1.5));
  const wallsUp = easeOut(seg(t, 1.2, 2.1));

  const floor = (
    <g>
      <polygon points={poly(P, [[0, 0], [FLOOR.w, 0], [FLOOR.w, FLOOR.d], [0, FLOOR.d]])} fill="var(--twin-floor)" opacity={fillIn} />
      {Object.values(ROOMS).map((r) => (
        <polygon key={r.name} points={poly(P, [[r.x, r.y], [r.x + r.w, r.y], [r.x + r.w, r.y + r.d], [r.x, r.y + r.d]])} fill="var(--twin-room)" opacity={fillIn} />
      ))}
      {/* aisle edge marks */}
      {[10.6, 12.6].map((y) => (
        <polyline key={y} points={poly(P, [[0.5, y], [29.5, y]])} fill="none" stroke={LINE} strokeWidth={1} strokeDasharray="6 6" {...hair} opacity={0.45 * fillIn} />
      ))}
      {PLAN_LINES.map((l, i) => {
        const pd = seg(t, 0.05 + i * 0.07, 0.6 + i * 0.07);
        return <polyline key={i} points={poly(P, l)} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - pd} fill="none" stroke={INK} strokeOpacity={0.55} strokeWidth={1} {...hair} />;
      })}
    </g>
  );

  // Back walls: tall, along y = 0 and x = 0. Dock doors sit in the back wall.
  const H = WALL_H * wallsUp;
  const back = (
    <g opacity={smooth(seg(t, 1.15, 1.35))}>
      <polygon points={pts([p(0, 0, 0), p(0, FLOOR.d, 0), p(0, FLOOR.d, H), p(0, 0, H)])} fill={SIDE2} {...edge} />
      <polygon points={pts([p(0, 0, 0), p(FLOOR.w, 0, 0), p(FLOOR.w, 0, H), p(0, 0, H)])} fill={SIDE} {...edge} />
      {DOCK_DOORS.map((x) => (
        <polygon key={x} points={pts([p(x, 0.01, 0), p(x + 2.8, 0.01, 0), p(x + 2.8, 0.01, Math.min(H, 2.7)), p(x, 0.01, Math.min(H, 2.7))])} fill={TOP} {...edge} />
      ))}
      {DOCK_DOORS.map((x) =>
        [0.7, 1.4, 2.1].filter((z) => z < H).map((z) => <line key={`${x}-${z}`} {...edge} strokeOpacity={0.4} x1={p(x, 0.01, z)[0]} y1={p(x, 0.01, z)[1]} x2={p(x + 2.8, 0.01, z)[0]} y2={p(x + 2.8, 0.01, z)[1]} />)
      )}
    </g>
  );

  const solids: Item[] = SOLIDS.map((s) => {
    const pop = s.kind === 'wall' || s.kind === 'column' ? wallsUp : backOut(seg(t, 1.45 + (s.i / SOLID_COUNT) * 0.8, 1.95 + (s.i / SOLID_COUNT) * 0.8));
    const h = Math.max(0.001, s.h * pop);
    const fills = s.kind === 'wall' ? [SIDE2, SIDE, SIDE2] : s.kind === 'belt' ? [SIDE, SIDE, SIDE2] : [TOP, SIDE, SIDE2];
    const el = (
      <g key={s.key} opacity={smooth(seg(t, 1.15, 1.35))}>
        {boxFaces(P, s.x, s.y, s.z ?? 0, s.w, s.d, h, s.key, fills, solidDetail(P, s, h))}
      </g>
    );
    return { d: s.x + s.w / 2 + s.y + s.d / 2, el };
  });

  const out = { floor, back, solids };
  if (done) cache.set(key, out);
  return out;
}

/* ───────── Things that move ───────── */

function Person({ P, w, helmet = true, t, hand, tone, id }: { P: Projector; w: Walker; helmet?: boolean; t: number; hand?: P3; tone?: string; id: string }) {
  const [x, y] = w.at;
  const p = P.p;
  const [fx, fy] = p(x, y, 0);
  const [hx, hy] = p(x, y, 0.86);
  const [sx, sy] = p(x, y, 1.42);
  const [cx, cy] = p(x, y, 1.62);
  const step = w.moving ? Math.sin(t * 9 + x) * 0.14 * UNIT : 0;
  const half = 0.22 * UNIT;
  const [rx, ry] = P.ring(0.3);
  const handPt = hand ? p(...hand) : null;
  return (
    <g key={id}>
      <ellipse cx={fx} cy={fy} rx={rx} ry={ry} fill="var(--twin-faint)" />
      <line x1={hx - 0.08 * UNIT} y1={hy} x2={fx - 0.08 * UNIT + step} y2={fy} stroke={INK} strokeWidth={1.4} {...hair} />
      <line x1={hx + 0.08 * UNIT} y1={hy} x2={fx + 0.08 * UNIT - step} y2={fy} stroke={INK} strokeWidth={1.4} {...hair} />
      <rect x={sx - half} y={sy} width={half * 2} height={hy - sy + 1} rx={half * 0.6} fill="var(--twin-vest)" stroke={tone ?? INK} strokeWidth={1.1} {...hair} />
      {/* arms */}
      <line x1={sx - half + 1} y1={sy + 2} x2={sx - half - 1 - step * 0.4} y2={sy + 0.5 * UNIT} stroke={INK} strokeWidth={1.2} {...hair} />
      {handPt ? (
        <polyline points={pts([[sx + half - 1, sy + 2], [lerp(sx + half, handPt[0], 0.5) + 2, lerp(sy, handPt[1], 0.5) + 4], handPt])} fill="none" stroke={INK} strokeWidth={1.6} {...hair} />
      ) : null}
      {handPt ? <circle cx={handPt[0]} cy={handPt[1]} r={2.3} fill={TOP} stroke={INK} strokeWidth={1.1} {...hair} /> : (
        <line x1={sx + half - 1} y1={sy + 2} x2={sx + half + 1 + step * 0.4} y2={sy + 0.5 * UNIT} stroke={INK} strokeWidth={1.2} {...hair} />
      )}
      <circle cx={cx} cy={cy} r={0.13 * UNIT} fill={TOP} stroke={INK} strokeWidth={1.1} {...hair} />
      {helmet ? (
        <path d={`M${cx - 0.15 * UNIT},${cy - 0.02 * UNIT} A${0.15 * UNIT},${0.15 * UNIT} 0 0 1 ${cx + 0.15 * UNIT},${cy - 0.02 * UNIT} Z`} fill={BLUE} stroke={INK} strokeWidth={1} {...hair} />
      ) : null}
      <circle cx={sx + half * 0.45} cy={sy + 0.16 * UNIT} r={1.6} fill={BLUE} />
    </g>
  );
}

function Forklift({ P, t }: { P: Projector; t: number }) {
  const f = forklift(t);
  const [x, y] = f.at;
  const body = boxFaces(P, x - 0.8, y - 0.5, 0.15, 1.6, 1.0, 0.95, 'fk-body');
  const fx = x + f.dir * 0.8;
  const mast = line(P, [fx, y - 0.4, 0.1], [fx, y - 0.4, 2.1], { stroke: INK, strokeWidth: 1.2 });
  const mast2 = line(P, [fx, y + 0.4, 0.1], [fx, y + 0.4, 2.1], { stroke: INK, strokeWidth: 1.2 });
  const fork1 = line(P, [fx, y - 0.3, 0.15], [fx + f.dir * 1.0, y - 0.3, 0.15], { stroke: INK, strokeWidth: 1.4 });
  const fork2 = line(P, [fx, y + 0.3, 0.15], [fx + f.dir * 1.0, y + 0.3, 0.15], { stroke: INK, strokeWidth: 1.4 });
  const cab = boxFaces(P, x - 0.75 + (f.dir < 0 ? 0.55 : 0), y - 0.45, 1.1, 0.9, 0.9, 0.9, 'fk-cab', ['none', 'none', 'none']);
  const [tx, ty] = P.p(x, y, 1.1);
  const [wx, wy] = P.p(x - 0.5, y + 0.5, 0.15);
  const [vx, vy] = P.p(x + 0.5, y + 0.5, 0.15);
  return (
    <g>
      {f.dir < 0 && (
        <>
          {mast}
          {mast2}
          {fork1}
          {fork2}
        </>
      )}
      {body}
      {cab}
      <circle cx={wx} cy={wy} r={0.22 * UNIT} fill={TOP} stroke={INK} strokeWidth={1} {...hair} />
      <circle cx={vx} cy={vy} r={0.22 * UNIT} fill={TOP} stroke={INK} strokeWidth={1} {...hair} />
      <circle cx={tx} cy={ty} r={2} fill={BLUE} />
      {f.dir > 0 && (
        <>
          {mast}
          {mast2}
          {fork1}
          {fork2}
        </>
      )}
    </g>
  );
}

function Robot({ P, t }: { P: Projector; t: number }) {
  const r = robotPose(t);
  const base: P3 = [35, 17.5, 0.8];
  const c = Math.cos(r.yaw);
  const s = Math.sin(r.yaw);
  const j1: P3 = [base[0], base[1], 1.5];
  const j2: P3 = [base[0] + c * 1.0, base[1] + s * 1.0, 2.2];
  const tip: P3 = [j2[0] + c * (0.8 + 0.7 * r.reach), j2[1] + s * (0.8 + 0.7 * r.reach), 1.3 + 0.3 * (1 - r.reach)];
  const seg2 = (a: P3, b: P3, k: string) => {
    const [x1, y1] = P.p(...a);
    const [x2, y2] = P.p(...b);
    return (
      <g key={k}>
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={INK} strokeWidth={0.36 * UNIT} strokeLinecap="round" strokeOpacity={0.85} />
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={SIDE} strokeWidth={0.36 * UNIT - 2.2} strokeLinecap="round" />
      </g>
    );
  };
  const joint = (a: P3, k: string) => {
    const [x, y] = P.p(...a);
    return <circle key={k} cx={x} cy={y} r={0.2 * UNIT} fill={TOP} stroke={INK} strokeWidth={1} {...hair} />;
  };
  return (
    <g>
      {seg2([base[0], base[1], 0.8], j1, 'a')}
      {seg2(j1, j2, 'b')}
      {seg2(j2, tip, 'c')}
      {joint(j1, 'j1')}
      {joint(j2, 'j2')}
      {joint(tip, 'j3')}
    </g>
  );
}

function Door({ P, t }: { P: Projector; t: number }) {
  const a = doorAngle(t);
  const [hx, hy] = DOOR.hinge;
  const ex = hx + Math.cos(a) * DOOR.len;
  const ey = hy + Math.sin(a) * DOOR.len;
  const p = P.p;
  const q = [p(hx, hy, 0), p(ex, ey, 0), p(ex, ey, DOOR.h), p(hx, hy, DOOR.h)];
  return <polygon points={pts(q)} fill={TOP} {...edge} stroke={INK} strokeOpacity={0.75} />;
}

function Cctv({ P, at, aim, k }: { P: Projector; at: P3; aim: P2; k: string }) {
  const [x, y] = P.p(...at);
  const [ax, ay] = P.p(aim[0], aim[1], 0);
  const ang = Math.atan2(ay - y, ax - x);
  const dir = Math.cos(ang) >= 0 ? 1 : -1;
  return (
    <g key={k}>
      <rect x={x - 0.35 * UNIT} y={y - 0.16 * UNIT} width={0.7 * UNIT} height={0.32 * UNIT} rx={2} fill={TOP} stroke={INK} strokeWidth={1} {...hair} />
      <circle cx={x + dir * 0.38 * UNIT} cy={y} r={0.12 * UNIT} fill={INK} />
    </g>
  );
}

/* ───────── Everything, for one moment ───────── */

/** A lamp's brightness `s` seconds after it was switched on: a short fluorescent flicker, then steady. */
function lampLevel(s: number) {
  if (s >= 0.42) return 1;
  if (s < 0) return 0;
  const steps: [number, number][] = [[0.05, 0.75], [0.11, 0.1], [0.19, 1], [0.25, 0.3], [0.33, 0.9], [0.38, 0.45], [0.42, 1]];
  for (const [end, v] of steps) if (s < end) return v;
  return 1;
}

/**
 * Everything, for one moment.
 * `night`: the night shift (dark theme). The lamps come on with a flicker
 * `nightSince` seconds after the switch (Infinity when they were already on),
 * pools of light fall on the floor, and the sensors read brighter.
 */
export function drawWorld(P: Projector, t: number, opts: { motion: boolean; night?: boolean; nightSince?: number }): WorldOut {
  const b = building(P, { t });
  const p = P.p;
  const labels: Label[] = [];
  const floorFx: ReactElement[] = [];
  const items: Item[] = [...b.solids];
  const fx: ReactElement[] = [];
  const built = t >= 2.2;
  const motion = opts.motion;

  /* Cold room fill: blue, warming to pale red while the door is open. */
  const T = coldTemp(t);
  const warm = clamp((T - 5) / 3);
  const cr = ROOMS.cold;
  floorFx.push(
    <g key="cold-tint" opacity={smooth(seg(t, 0.9, 1.5))}>
      <polygon points={poly(P, [[cr.x, cr.y], [cr.x + cr.w, cr.y], [cr.x + cr.w, cr.y + cr.d], [cr.x, cr.y + cr.d]])} fill="var(--twin-blue-soft)" opacity={1 - warm} />
      <polygon points={poly(P, [[cr.x, cr.y], [cr.x + cr.w, cr.y], [cr.x + cr.w, cr.y + cr.d], [cr.x, cr.y + cr.d]])} fill="var(--twin-red-soft)" opacity={warm} />
    </g>
  );

  /* Night shift: pools of lamp light on the floor, under the fixtures. */
  const night = !!opts.night;
  const lampLv = LAMPS.map((_, k) => (night ? lampLevel((opts.nightSince ?? Infinity) - k * 0.06) : 0));
  if (night) {
    LAMPS.forEach(([lx, ly], k) => {
      const lv = lampLv[k];
      if (lv <= 0) return;
      const ring = (r: number) => Array.from({ length: 18 }, (_, i) => [lx + Math.cos((i / 18) * Math.PI * 2) * r, ly + Math.sin((i / 18) * Math.PI * 2) * r] as P2);
      floorFx.push(
        <g key={`pool-${k}`} opacity={lv}>
          <polygon points={poly(P, ring(3.2))} fill="var(--twin-lamp)" opacity={0.07} />
          <polygon points={poly(P, ring(1.8))} fill="var(--twin-lamp)" opacity={0.08} />
        </g>
      );
    });
  }

  /* Warm air drifting in through the open door. */
  const open = doorAngle(t) / ((105 * Math.PI) / 180);
  if (motion && open > 0.05) {
    for (let k = 0; k < 16; k++) {
      const life = ((t * 0.55 + rand(k)) % 1 + 1) % 1;
      const x = 14.3 + rand(k + 9) * 1.5 + Math.sin(t * 2 + k) * 0.25;
      const y = 10.6 - life * 4.2;
      const z = 0.4 + rand(k + 3) * 1.1;
      const [px, py] = p(x, y, z);
      fx.push(<circle key={`air-${k}`} cx={px} cy={py} r={1.6} fill={RED} opacity={0.35 * open * Math.sin(life * Math.PI)} />);
    }
  }

  /* Zone B: outline draws, hatching sweeps, red pulse on entry. */
  const zoneIn = seg(t, 37.8, 38.6);
  const zoneAlpha = zoneIn > 0 ? 1 - smooth(seg(t, 44.2, 45.4)) : 0;
  if (zoneAlpha > 0) {
    const inZone = intruderInZone(t);
    const pulse = inZone ? 0.5 + 0.5 * Math.sin(t * 9) : 0;
    const hatchP = smooth(seg(t, 38.5, 39.4));
    const hatch: ReactElement[] = [];
    for (let k = 0; k < 26; k++) {
      if (k / 26 > hatchP) break;
      const a = 31 + k * 0.62;
      hatch.push(<line key={k} x1={p(a, 13.6)[0]} y1={p(a, 13.6)[1]} x2={p(a - 8.6, 22.2)[0]} y2={p(a - 8.6, 22.2)[1]} stroke={inZone ? RED : INK} strokeOpacity={0.28} strokeWidth={1} {...hair} />);
    }
    floorFx.push(
      <g key="zone" opacity={zoneAlpha}>
        <clipPath id="twin-zone-clip">
          <polygon points={poly(P, ZONE_B)} />
        </clipPath>
        <polygon points={poly(P, ZONE_B)} fill={RED} opacity={inZone ? 0.1 + 0.12 * pulse : 0} />
        <g clipPath="url(#twin-zone-clip)">{hatch}</g>
        <polygon points={poly(P, ZONE_B)} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - zoneIn} fill="none" stroke={inZone ? RED : INK} strokeWidth={1.4} {...hair} />
      </g>
    );
    if (motion && inZone) {
      // Red ripples off the zone's edge.
      const cx = 35.2;
      const cy = 18;
      for (let k = 0; k < 2; k++) {
        const q = ((t * 0.9 + k * 0.5) % 1 + 1) % 1;
        const sc = 1 + q * 0.22;
        const ring = ZONE_B.map(([x, y]) => [cx + (x - cx) * sc, cy + (y - cy) * sc] as P2);
        floorFx.push(<polygon key={`zr${k}`} points={poly(P, ring)} fill="none" stroke={RED} strokeWidth={1} {...hair} opacity={(1 - q) * 0.7} />);
      }
    }
    labels.push({ key: 'zoneB', at: [36.8, 14.6, 0], text: 'Zone B · restricted', tone: inZone ? 'alert' : 'ink', alpha: win(t, 38.2, 44.4), prio: 3 });
  }

  /* Camera 04's view of line 2, with a scanline sweeping it. */
  const camMode = win(t, 21.5, 28.9, 0.6, 0.6);
  if (camMode > 0) {
    const c = CAMERAS[0].at;
    const corners = FRUSTUM.map(([x, y]) => p(x, y, 0));
    const [cx, cy] = p(...c);
    floorFx.push(
      <g key="frustum" opacity={camMode}>
        <polygon points={pts(corners)} fill={BLUE} opacity={0.06} />
        <polygon points={pts(corners)} fill="none" stroke={BLUE} strokeWidth={1} strokeDasharray="4 4" {...hair} />
      </g>
    );
    fx.push(
      <g key="frustum-rays" opacity={camMode * 0.6}>
        {corners.map(([x, y], k) => (
          <line key={k} x1={cx} y1={cy} x2={x} y2={y} stroke={BLUE} strokeWidth={1} strokeDasharray="3 5" {...hair} />
        ))}
      </g>
    );
    if (motion) {
      const q = ((t - 21.5) / 1.7) % 1;
      const a = [lerp(FRUSTUM[0][0], FRUSTUM[3][0], q), lerp(FRUSTUM[0][1], FRUSTUM[3][1], q)] as P2;
      const bb = [lerp(FRUSTUM[1][0], FRUSTUM[2][0], q), lerp(FRUSTUM[1][1], FRUSTUM[2][1], q)] as P2;
      const a2 = [lerp(FRUSTUM[0][0], FRUSTUM[3][0], Math.max(0, q - 0.08)), lerp(FRUSTUM[0][1], FRUSTUM[3][1], Math.max(0, q - 0.08))] as P2;
      const b2 = [lerp(FRUSTUM[1][0], FRUSTUM[2][0], Math.max(0, q - 0.08)), lerp(FRUSTUM[1][1], FRUSTUM[2][1], Math.max(0, q - 0.08))] as P2;
      floorFx.push(
        <g key="scan" opacity={camMode}>
          <polygon points={poly(P, [a2, b2, bb, a])} fill={BLUE} opacity={0.09} />
          <polyline points={poly(P, [a, bb])} fill="none" stroke={BLUE} strokeWidth={1.2} {...hair} opacity={0.7} />
        </g>
      );
    }
    labels.push({ key: 'cam04', at: [c[0], c[1], c[2] + 0.3], text: 'Camera 04', tone: 'signal', alpha: camMode, prio: 2 });
  }

  /* Trilateration: three gateways draw circles that meet on the walker. */
  const wf = walkerFront(t);
  const tri = win(t, 13.9, 20.6, 0.6, 0.6);
  if (tri > 0) {
    const gws = GATEWAYS.filter((g) => g.id !== 'GW-2');
    gws.forEach((g, k) => {
      const dist = Math.hypot(wf.at[0] - g.at[0], wf.at[1] - g.at[1]);
      const grow = easeOut(seg(t, 14.0 + k * 0.25, 14.9 + k * 0.25));
      const [rx, ry] = P.ring(dist * grow);
      const [cx, cy] = p(g.at[0], g.at[1], 0);
      floorFx.push(<ellipse key={`rssi-${g.id}`} cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={BLUE} strokeWidth={1} strokeDasharray="5 5" {...hair} opacity={0.55 * tri} />);
      floorFx.push(<line key={`rssi-l-${g.id}`} x1={cx} y1={cy} x2={p(wf.at[0], wf.at[1], 0)[0]} y2={p(wf.at[0], wf.at[1], 0)[1]} stroke={BLUE} strokeWidth={1} {...hair} opacity={0.25 * tri * grow} />);
    });
    const [ex, ey] = p(wf.at[0], wf.at[1], 0);
    const lock = seg(t, 15.2, 15.6);
    floorFx.push(
      <g key="fix" opacity={tri * lock}>
        <circle cx={ex} cy={ey} r={7} fill="none" stroke={BLUE} strokeWidth={1.2} {...hair} />
        <line x1={ex - 11} y1={ey} x2={ex + 11} y2={ey} stroke={BLUE} strokeWidth={1} {...hair} />
        <line x1={ex} y1={ey - 7} x2={ex} y2={ey + 7} stroke={BLUE} strokeWidth={1} {...hair} />
      </g>
    );
    // Fading breadcrumbs behind the walkers.
    if (motion)
      for (const [fn, id] of [[walkerFront, 'f'], [walkerAisle, 'a']] as const) {
        for (let k = 1; k <= 9; k++) {
          const tt = Math.floor(t / 0.32) * 0.32 - k * 0.32;
          const w = fn(tt).at;
          const [bx, by] = p(w[0], w[1], 0);
          floorFx.push(<circle key={`crumb-${id}-${k}`} cx={bx} cy={by} r={1.7} fill={BLUE} opacity={tri * (1 - k / 10) * 0.7} />);
        }
      }
    labels.push({ key: 'w-front', at: [wf.at[0], wf.at[1], 2.0], text: 'W-14 · line 2, bay 3', tone: 'signal', alpha: tri * lock, prio: 2 });
    labels.push({ key: 'w-aisle', at: [walkerAisle(t).at[0], walkerAisle(t).at[1], 2.0], text: 'W-11', tone: 'signal', alpha: tri, prio: 1 });
    const fk = forklift(t);
    labels.push({ key: 'fk', at: [fk.at[0], fk.at[1], 2.3], text: 'A-207 · forklift', tone: 'signal', alpha: tri, prio: 2 });
  }

  /* Machine E-03 running hot, with a shimmer of heat. */
  const e3 = e03Temp(t);
  const heat = clamp((e3 - 28) / 8) * win(t, 16, 21.4, 0.5, 0.8);
  if (motion && heat > 0.02) {
    for (let k = 0; k < 3; k++) {
      const x0 = 21.4 + k * 0.6;
      const path: P2[] = [];
      for (let s = 0; s <= 10; s++) {
        const z = 1.7 + s * 0.13;
        const [px, py] = p(x0, 13.9, z);
        path.push([px + Math.sin(z * 9 - t * 7 + k) * 1.8, py]);
      }
      fx.push(<polyline key={`heat-${k}`} points={pts(path)} fill="none" stroke={RED} strokeWidth={1} {...hair} opacity={0.5 * heat} />);
    }
  }

  /* Gateways drop in during the cold open, then hold their place. */
  GATEWAYS.forEach((g) => {
    const t0 = 1.9 + g.i * 0.12;
    const land = seg(t, t0, t0 + 0.45);
    if (land <= 0) return;
    const fall = (1 - easeOut(land)) * 4;
    const z = g.at[2] + fall;
    const el = boxFaces(P, g.at[0] - 0.28, g.at[1] - (g.id === 'GW-2' ? 0 : 0.2), z - 0.15, 0.56, g.id === 'GW-2' ? 0.25 : 0.4, 0.3, `gw-${g.id}`);
    const [ax, ay] = p(g.at[0] + 0.15, g.at[1], z + 0.15);
    items.push({
      d: g.at[0] + g.at[1] + 0.6,
      el: (
        <g key={`gw-${g.id}`} opacity={land > 0 ? 1 : 0}>
          {el}
          <line x1={ax} y1={ay} x2={ax + 2} y2={ay - 0.6 * UNIT} stroke={INK} strokeWidth={1.1} {...hair} />
        </g>
      ),
    });
    if (motion && t < 3.2) {
      const q = seg(t, t0 + 0.45, t0 + 1.2);
      if (q > 0 && q < 1) {
        const [cx, cy] = p(g.at[0], g.at[1], g.at[2]);
        fx.push(<circle key={`land-${g.id}`} cx={cx} cy={cy} r={(0.3 + q * 1.2) * UNIT} fill="none" stroke={BLUE} strokeWidth={1} {...hair} opacity={1 - q} />);
      }
    }
    labels.push({ key: g.id, at: [g.at[0], g.at[1], g.at[2] + 0.45], text: g.id, tone: 'ink', alpha: Math.max(win(t, 2.1, 3.6, 0.3, 0.6), g.id === 'GW-2' ? win(t, 4.4, 12.6) : 0, g.id === 'GW-4' ? win(t, 17.6, 20.6) : 0), prio: 1 });
  });

  /* Sensors blink on with a little tick. */
  const wave = t >= 43.4 ? (t - 43.4) * 18 : -1;
  const waveFade = 1 - smooth(seg(t, 45.3, 45.95));
  const nearestGw = (x: number, y: number) => Math.min(...GATEWAYS.map((g) => Math.hypot(g.at[0] - x, g.at[1] - y)));
  SENSORS.forEach((s, k) => {
    const t0 = 2.3 + k * 0.06;
    const q = seg(t, t0, t0 + 0.28);
    if (q <= 0) return;
    const sc = q < 0.6 ? (q / 0.6) * 1.35 : 1.35 - 0.35 * ((q - 0.6) / 0.4);
    const [x, y] = p(...s.at);
    let tone = BLUE;
    if (s.id === 'T-01' && T > LIMIT) tone = RED;
    if (s.id === 'E-03' && e3 > E03_LIMIT) tone = RED;
    const reached = wave >= 0 && nearestGw(s.at[0], s.at[1]) <= wave;
    const green = reached ? waveFade : 0;
    // Each reading is a soft pulse; T-01 and E-03 pulse when they send.
    const pulseT = s.id === 'T-01' ? ((t - 4.6) % 1.2 + 1.2) % 1.2 : 9;
    const pulse = motion && t > 4.4 && t < 12.8 && pulseT < 0.5 ? pulseT / 0.5 : -1;
    items.push({
      d: s.mount === 'top' ? s.at[0] + s.at[1] + 1.2 : -1,
      el: (
        <g key={`s-${s.id}`}>
          <g transform={`translate(${x} ${y}) scale(${sc})`}>
            <rect x={-0.17 * UNIT} y={-0.2 * UNIT} width={0.34 * UNIT} height={0.4 * UNIT} rx={1.5} fill={TOP} stroke={INK} strokeWidth={1} {...hair} />
            <circle r={1.9} fill={green > 0.01 ? OK : tone} />
          </g>
          {night && <circle cx={x} cy={y} r={0.34 * UNIT} fill={tone} opacity={0.22 * lampLv[0]} />}
          {pulse >= 0 && <circle cx={x} cy={y} r={(0.2 + pulse * 0.6) * UNIT} fill="none" stroke={tone} strokeWidth={1} {...hair} opacity={1 - pulse} />}
          {green > 0.01 && reached && <circle cx={x} cy={y} r={0.45 * UNIT} fill="none" stroke={OK} strokeWidth={1.1} {...hair} opacity={green} />}
        </g>
      ),
    });
  });
  // The gateways themselves light up green as the wave leaves them.
  if (wave >= 0 && waveFade > 0) {
    GATEWAYS.forEach((g) => {
      const [cx, cy] = p(g.at[0], g.at[1], 0);
      const [rx, ry] = P.ring(Math.min(wave, 30));
      floorFx.push(<ellipse key={`wave-${g.id}`} cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={OK} strokeWidth={1} {...hair} opacity={0.4 * waveFade * (1 - clamp(wave / 30))} />);
    });
  }

  labels.push({ key: 'T-01', at: [12.2, 0.15, 2.3], text: `T-01 · ${T.toFixed(1)}°C`, tone: T > LIMIT ? 'alert' : 'signal', alpha: win(t, 4.3, 12.7), prio: 4 });
  labels.push({ key: 'E-01', at: [16.5, 5.6, 1.6], text: 'E-01 · pallet', tone: 'ink', alpha: win(t, 4.8, 12.4), prio: 1 });
  labels.push({ key: 'E-03', at: [22, 13.9, 2.2], text: `E-03 · ${e3.toFixed(1)}°C`, tone: e3 > E03_LIMIT ? 'alert' : 'signal', alpha: win(t, 15.6, 20.8), prio: 4 });
  labels.push({ key: 'door', at: [15.2, 11.4, 1.6], text: open > 0.5 ? 'Door open' : 'Door', tone: open > 0.5 ? 'alert' : 'ink', alpha: win(t, 5.4, 11.2) * (open > 0.05 ? 1 : 0.0), prio: 3 });

  /* Cameras on their mounts. */
  CAMERAS.forEach((c, k) => {
    const show = smooth(seg(t, 2.4 + k * 0.08, 2.7 + k * 0.08));
    if (show <= 0) return;
    const pole = k === 0 ? line(P, [c.at[0], c.at[1], 0], [c.at[0], c.at[1], c.at[2] - 0.15], { stroke: INK, strokeWidth: 1.2 }) : null;
    items.push({
      d: c.at[0] + c.at[1] + (k === 1 ? -40 : 0.7),
      el: (
        <g key={`cam-${k}`} opacity={show}>
          {pole}
          <Cctv P={P} at={c.at} aim={c.aim} k={`cctv-${k}`} />
        </g>
      ),
    });
  });

  /* Door, belt items, people, forklift, robot. */
  if (built) {
    items.push({ d: 15 + 10.5, el: <Door key="door" P={P} t={t} /> });
    const appear = smooth(seg(t, 2.4, 2.9));
    beltItems(t).forEach((x, k) => {
      items.push({ d: x + 16 + 0.1, el: <g key={`belt-${k}`} opacity={appear}>{boxFaces(P, x - 0.3, 15.7, 0.9, 0.6, 0.6, 0.35, `bi-${k}`)}</g> });
    });
    // Workpiece at station B.
    items.push({ d: 14 + 16 + 0.2, el: <g key="wp" opacity={appear}>{boxFaces(P, 13.6, 15.75, 0.9, 0.8, 0.5, 0.12, 'wp')}</g> });

    const sway = (k: number): Walker => ({ at: [STATIONS[k].x + Math.sin(t * 0.8 + k) * 0.12, OPERATOR_Y], heading: 1, moving: false });
    const ppeMiss = seg(t, 24.6, 25.0) > 0 && t < 28.9;
    items.push({ d: STATIONS[0].x + OPERATOR_Y, el: <g key="opA" opacity={appear}><Person P={P} w={sway(0)} t={t} id="opA" /></g> });
    // During the SOP chapter the worker at station B carries a brand-blue outline.
    const sopOn = win(t, 29.4, 37.2, 0.4, 0.4);
    items.push({ d: STATIONS[1].x + OPERATOR_Y, el: <g key="opB" opacity={appear} filter={sopOn > 0.02 ? 'url(#twin-outline)' : undefined}><Person P={P} w={sway(1)} t={t} id="opB" hand={sopHand(t)} /></g> });
    items.push({ d: STATIONS[2].x + OPERATOR_Y, el: <g key="opC" opacity={appear}><Person P={P} w={sway(2)} t={t} id="opC" helmet={false} tone={ppeMiss ? RED : undefined} /></g> });
    const wa = walkerAisle(t);
    items.push({ d: wa.at[0] + wa.at[1], el: <g key="wa" opacity={appear}><Person P={P} w={wa} t={t} id="wa" /></g> });
    items.push({ d: wf.at[0] + wf.at[1], el: <g key="wf" opacity={appear}><Person P={P} w={wf} t={t} id="wf" /></g> });
    const iz = intruder(t);
    items.push({ d: iz.at[0] + iz.at[1], el: <g key="iz" opacity={appear}><Person P={P} w={iz} t={t} id="iz" tone={intruderInZone(t) ? RED : undefined} /></g> });
    const fk = forklift(t);
    items.push({ d: fk.at[0] + fk.at[1], el: <g key="fk" opacity={appear}><Forklift P={P} t={t} /></g> });
    items.push({ d: 35 + 17.5 + 0.7, el: <g key="robot" opacity={appear}><Robot P={P} t={t} /></g> });

    /* Robot cell context: fence posts with a top rail (open where people walk in),
       the end of the conveyor, and a warning sign at the cell's corner. */
    const FENCE: [P2, P2][] = [
      [ZONE_B[0], ZONE_B[1]],
      [ZONE_B[1], ZONE_B[2]],
      [ZONE_B[2], ZONE_B[3]],
      [ZONE_B[4], ZONE_B[0]],
    ];
    FENCE.forEach(([a, b], e) => {
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const n = Math.max(1, Math.round(len / 1.3));
      for (let i = 0; i <= n; i++) {
        const x = lerp(a[0], b[0], i / n);
        const y = lerp(a[1], b[1], i / n);
        items.push({ d: x + y + 0.05, el: <g key={`fp-${e}-${i}`} opacity={appear}>{line(P, [x, y, 0], [x, y, 1.15], { stroke: INK, strokeWidth: 1.5 })}</g> });
      }
      for (let i = 0; i < n; i++) {
        const x0 = lerp(a[0], b[0], i / n);
        const y0 = lerp(a[1], b[1], i / n);
        const x1 = lerp(a[0], b[0], (i + 1) / n);
        const y1 = lerp(a[1], b[1], (i + 1) / n);
        items.push({
          d: (x0 + x1) / 2 + (y0 + y1) / 2 + 0.04,
          el: (
            <g key={`fr-${e}-${i}`} opacity={appear}>
              {line(P, [x0, y0, 1.15], [x1, y1, 1.15], { stroke: INK, strokeWidth: 1.1 })}
              {line(P, [x0, y0, 0.6], [x1, y1, 0.6], { stroke: LINE, strokeWidth: 0.9 })}
            </g>
          ),
        });
      }
    });
    // Conveyor end: the belt runs out onto a short end table with a tote waiting.
    items.push({ d: 29.6 + 16 + 0.3, el: <g key="belt-end" opacity={appear}>{boxFaces(P, 29, 15.3, 0, 1.3, 1.4, 0.75, 'belt-end')}{boxFaces(P, 29.25, 15.5, 0.75, 0.8, 0.9, 0.4, 'belt-tote', [TOP, SIDE, SIDE2])}</g> });
    // Warning sign on a post at the cell's front corner.
    {
      const [sx, sy] = P.p(31.3, 13.6, 1.9);
      const r = 0.36 * UNIT;
      items.push({
        d: 31.3 + 13.6 + 0.2,
        el: (
          <g key="warn" opacity={appear}>
            {line(P, [31.3, 13.6, 0], [31.3, 13.6, 1.6], { stroke: INK, strokeWidth: 1.3 })}
            <polygon points={`${sx},${sy - r} ${sx + r * 0.95},${sy + r * 0.7} ${sx - r * 0.95},${sy + r * 0.7}`} fill={TOP} stroke={RED} strokeWidth={1.6} {...hair} />
            <line x1={sx} y1={sy - r * 0.3} x2={sx} y2={sy + r * 0.22} stroke={RED} strokeWidth={1.6} {...hair} />
            <circle cx={sx} cy={sy + r * 0.45} r={1.1} fill={RED} />
          </g>
        ),
      });
    }
  }

  /* Packets: a reading travels to its gateway, rings it, then rises to the platform. */
  if (motion) {
    for (const f of SIGNALS.f) {
      const q = (t - f.t0) / f.dur;
      if (q < 0 || q > 1) continue;
      const col = f.tone === 'alert' ? RED : BLUE;
      const pathPts = f.path.map((a) => p(...a));
      if (!f.up) fx.push(<polyline key={`path-${f.t0}`} points={pts(pathPts)} fill="none" stroke={col} strokeWidth={1} strokeDasharray="3 4" {...hair} opacity={0.5} />);
      for (let k = 3; k >= 0; k--) {
        const e = easeOut(clamp(q - k * 0.07));
        const [x, y] = p(...along(f.path, e));
        const size = 0.3 * UNIT * (1 - k * 0.15);
        fx.push(<rect key={`pk-${f.t0}-${k}`} x={x - size / 2} y={y - size / 2} width={size} height={size} rx={1} fill={col} opacity={(k === 0 ? 1 : 0.5 - k * 0.12) * (f.up ? 1 - q : 1)} />);
      }
    }
    for (const r of SIGNALS.r) {
      const q = (t - r.t0) / r.dur;
      if (q < 0 || q > 1) continue;
      const col = r.tone === 'alert' ? RED : r.tone === 'ok' ? OK : BLUE;
      const [x, y] = p(...r.at);
      for (let k = 0; k < 2; k++) {
        const qq = clamp(q * 1.25 - k * 0.25);
        if (qq <= 0) continue;
        fx.push(<circle key={`rp-${r.t0}-${k}`} cx={x} cy={y} r={(0.25 + qq * 1.1) * UNIT} fill="none" stroke={col} strokeWidth={1} {...hair} opacity={(1 - qq) * 0.8} />);
      }
    }
  }

  items.sort((a, b2) => a.d - b2.d);
  /* The lamp fixtures themselves, drawn last so they hang over everything. */
  if (night) {
    LAMPS.forEach(([lx, ly], k) => {
      const lv = lampLv[k];
      const [ax, ay] = p(lx - 0.7, ly, LAMP_Z);
      const [bx, by] = p(lx + 0.7, ly, LAMP_Z);
      fx.push(
        <g key={`lamp-${k}`}>
          <line x1={ax} y1={ay} x2={bx} y2={by} stroke={INK} strokeWidth={2.2} strokeLinecap="round" opacity={0.5} />
          <line x1={ax} y1={ay + 1.5} x2={bx} y2={by + 1.5} stroke="var(--twin-lamp)" strokeWidth={1.6} strokeLinecap="round" opacity={0.25 + 0.75 * lv} />
        </g>
      );
    });
  }

  const desat = camMode;
  void PART_H;

  return {
    floor: (
      <g>
        {b.floor}
        {floorFx}
        {b.back}
      </g>
    ),
    objects: <g>{items.map((i) => i.el)}</g>,
    fx: <g>{fx}</g>,
    labels,
    desat,
  };
}
