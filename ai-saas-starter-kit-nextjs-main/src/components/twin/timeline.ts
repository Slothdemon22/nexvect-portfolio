/* The single clock. Every moving thing in the twin is a pure function of t,
   in seconds, so the film can be scrubbed, paused, looped and jumped to a
   chapter without any state to unwind. The cold open plays once (0 to 3 s);
   after that the loop runs 3 to 46 s, so every repeating motion here has a
   period that divides 43 s and lands where it started. */

import { twinTimeline as TL, type TwinChapter, type TwinCamera } from '@/content/scenarios';
import type { P2, P3 } from './iso';
import { ISO_PITCH } from './iso';
import { camEase, clamp, easeInOut, lerp, seg, smooth } from './math';
import { gw, inPolygon, sensor, ZONE_B } from './facility';

export const LOOP = TL.loop;
export const LOOP_TO = TL.loopTo;
const SPAN = LOOP - LOOP_TO;
const TAU = Math.PI * 2;
/** Phase of a repeating motion with the given number of cycles per loop. */
const cyc = (t: number, perLoop: number, phase = 0) => ((t - LOOP_TO) / (SPAN / perLoop) + phase) * TAU;

export const CHAPTERS = TL.chapters;
export const chapterIndexAt = (t: number) => {
  const i = CHAPTERS.findIndex((c) => t >= c.start && t < c.end);
  return i === -1 ? CHAPTERS.length - 1 : i;
};
export const chapterAt = (t: number) => CHAPTERS[chapterIndexAt(t)];

/* ───────── Camera ───────── */

export type CamPose = TwinCamera & { pitch: number };

/** Slow moves inside a chapter, on top of its camera target. */
function drift(c: TwinChapter, t: number): TwinCamera {
  const p = easeInOut(seg(t, c.start + 0.4, c.end));
  const { x, y, zoom } = c.camera;
  switch (c.id) {
    case 'open':
      return { x, y: y + 1.2 * (1 - easeInOut(seg(t, 0.4, 3))), zoom: zoom * (0.8 + 0.2 * easeInOut(seg(t, 0.4, 3))) };
    case 'climate':
      return { x, y, zoom: zoom * (1 + 0.05 * p) };
    case 'tags':
      // Pans along the line, left to right.
      return { x: x - 4 + 8 * p, y: y + 0.6 * p, zoom };
    case 'ppe':
      return { x: x - 1 + 2 * p, y, zoom };
    case 'sop':
      return { x, y, zoom: zoom * (0.92 + 0.1 * p) };
    case 'zones':
      return { x: x - 0.6 + 0.6 * p, y, zoom: zoom * (1 + 0.04 * p) };
    default:
      return { x, y, zoom };
  }
}

const DOLLY = 1.4;

export function cameraAt(t: number): CamPose {
  const i = chapterIndexAt(t);
  const c = CHAPTERS[i];
  // The cold open starts a little higher, looking down on the plan.
  const pitch = t < LOOP_TO ? lerp(52, ISO_PITCH, easeInOut(seg(t, 0.4, 3))) : ISO_PITCH;
  const here = drift(c, t);
  if (i === 0) return { ...here, pitch };
  const prev = CHAPTERS[i - 1];
  const from = drift(prev, prev.end);
  const p = camEase(seg(t, c.start, c.start + DOLLY));
  return {
    x: lerp(from.x, here.x, p),
    y: lerp(from.y, here.y, p),
    zoom: lerp(from.zoom, here.zoom, p),
    pitch,
  };
}

export const mixCam = (a: CamPose, b: CamPose, p: number): CamPose => ({
  x: lerp(a.x, b.x, p),
  y: lerp(a.y, b.y, p),
  zoom: lerp(a.zoom, b.zoom, p),
  pitch: lerp(a.pitch, b.pitch, p),
});

/* ───────── Readings ───────── */

export const LIMIT = 8.0;

export function coldTemp(t: number) {
  const base = 3.9 + 0.06 * Math.sin(t * 2.1) + 0.04 * Math.sin(t * 5.3);
  const rise = smooth(seg(t, 6.2, 10.2)) * 5.2;
  const fall = smooth(seg(t, 10.6, 12.8));
  return base + rise * (1 - fall);
}

export function doorAngle(t: number) {
  return (105 * Math.PI) / 180 * (easeInOut(seg(t, 5.6, 6.4)) - easeInOut(seg(t, 10.2, 11.0)));
}

export function e03Temp(t: number) {
  const p = seg(t, 16.6, 18.6);
  return 24.2 + 0.15 * Math.sin(t * 3.1) + 14 * p * p * (1 - smooth(seg(t, 20, 21.4)));
}
export const E03_LIMIT = 35;

/* ───────── People and machines ───────── */

export type Walker = { at: P2; heading: number; moving: boolean };

/** Tracked walker on the front aisle: the one the gateways locate. */
export function walkerFront(t: number): Walker {
  const a = cyc(t, 5);
  return { at: [9 + 8 * (0.5 - 0.5 * Math.cos(a)), 21.3], heading: Math.sin(a) >= 0 ? 1 : -1, moving: true };
}

export function walkerAisle(t: number): Walker {
  const a = cyc(t, 6, 0.3);
  return { at: [3.6 + 4.4 * (0.5 - 0.5 * Math.cos(a)), 11.7], heading: Math.sin(a) >= 0 ? 1 : -1, moving: true };
}

export function forklift(t: number) {
  const a = cyc(t, 3, 0.1);
  return { at: [19.5 + 7.5 * Math.cos(a), 10.95] as P2, dir: -Math.sin(a) >= 0 ? 1 : -1 };
}

const W6_HOME: P2 = [27.6, 22.8];
const W6_IN: P2 = [34, 19.6];
/** The person who walks into zone B. */
export function intruder(t: number): Walker {
  const go = smooth(seg(t, 39, 41.4));
  const back = smooth(seg(t, 42.4, 44.6));
  const p = go * (1 - back);
  return {
    at: [lerp(W6_HOME[0], W6_IN[0], p), lerp(W6_HOME[1], W6_IN[1], p)],
    heading: back > 0 ? -1 : 1,
    moving: (go > 0 && go < 1) || (back > 0 && back < 1),
  };
}
export const intruderInZone = (t: number) => inPolygon(intruder(t).at, ZONE_B);

export function robotPose(t: number) {
  const a = cyc(t, 10);
  return { yaw: 0.2 + 1.15 * Math.sin(a), reach: 0.5 + 0.5 * Math.sin(a * 2 + 0.6) };
}

/** Belt items move at a pace that brings them back to the same place each loop. */
export const BELT_SPEED = (4 * 5) / SPAN;
export function beltItems(t: number) {
  const out: number[] = [];
  for (let k = 0; k < 7; k++) out.push(2.3 + (((t - LOOP_TO) * BELT_SPEED + k * 4) % 26.4 + 26.4) % 26.4);
  return out;
}

/* SOP at station B: the hand visits each step's place; step 5 is skipped. */
export const SOP_STEPS = [
  { label: 'Pick gasket', at: 30.2, hand: [12.9, 16.9, 1.0] as P3 },
  { label: 'Seat gasket', at: 31.1, hand: [13.9, 16.1, 1.02] as P3 },
  { label: 'Press fit', at: 32.0, hand: [14.0, 16.0, 0.94] as P3 },
  { label: 'Torque check', at: 32.9, hand: [14.5, 16.1, 1.05] as P3 },
  { label: 'Apply label', at: 33.8, hand: [15.3, 16.6, 1.12] as P3, skipped: true },
  { label: 'Place on belt', at: 34.0, hand: [15.0, 16.0, 0.98] as P3 },
];
export const SOP_SKIP_SEEN = 34.3;
const SOP_REST: P3 = [14.25, 17.25, 1.0];

/** Reach is exaggerated around the operator's chest so each step reads at hero size. */
const SOP_BODY: P3 = [14.0, 17.3, 1.0];
const REACH = 1.4;
const reach = (h: P3): P3 => [SOP_BODY[0] + (h[0] - SOP_BODY[0]) * REACH, SOP_BODY[1] + (h[1] - SOP_BODY[1]) * REACH, h[2] + 0.12];

/** The hand arrives at each step's place on its beat, holds there through the
    tick on the checklist (a short pause), then travels to the next one. */
export function sopHand(t: number): P3 {
  const keys: { at: number; p: P3; hold: number }[] = [{ at: 29.6, p: SOP_REST, hold: 0.1 }];
  for (const s of SOP_STEPS) if (!s.skipped) keys.push({ at: s.at, p: reach(s.hand), hold: 0.5 });
  keys.push({ at: 35.0, p: SOP_REST, hold: 0 });
  if (t <= keys[0].at || t >= keys[keys.length - 1].at) return SOP_REST;
  for (let i = keys.length - 2; i >= 0; i--) {
    const a = keys[i];
    if (t < a.at) continue;
    const b = keys[i + 1];
    const leave = a.at + Math.min(a.hold, (b.at - a.at) * 0.6);
    if (t < leave) return a.p;
    const p = easeInOut(clamp((t - leave) / (b.at - leave)));
    return [lerp(a.p[0], b.p[0], p), lerp(a.p[1], b.p[1], p), lerp(a.p[2], b.p[2], p) + Math.sin(p * Math.PI) * 0.22];
  }
  return SOP_REST;
}

/* ───────── Signals ───────── */

export type Flight = { t0: number; dur: number; path: P3[]; tone: 'signal' | 'alert'; up?: boolean };
export type Ripple = { t0: number; dur: number; at: P3; tone: 'signal' | 'alert' | 'ok' };

const up = (p: P3, by = 7): P3 => [p[0], p[1], p[2] + by];

/** One beat: reading → gateway → up to the platform. */
function beat(list: { f: Flight[]; r: Ripple[] }, t0: number, from: P3, gwId: string, tone: 'signal' | 'alert', leg = 0.55) {
  const g = gw(gwId);
  const mid: P3 = [(from[0] + g[0]) / 2, (from[1] + g[1]) / 2, Math.max(from[2], g[2]) + 0.4];
  list.f.push({ t0, dur: leg, path: [from, mid, g], tone });
  list.r.push({ t0: t0 + leg, dur: 0.8, at: g, tone });
  list.f.push({ t0: t0 + leg + 0.05, dur: 0.6, path: [g, up(g)], tone, up: true });
}

export const SIGNALS = (() => {
  const s = { f: [] as Flight[], r: [] as Ripple[] };
  for (let k = 0; k < 7; k++) {
    const t0 = 4.6 + k * 1.2;
    beat(s, t0, sensor('T-01'), 'GW-2', coldTemp(t0 + 0.6) > LIMIT ? 'alert' : 'signal');
  }
  for (let k = 0; k < 4; k++) {
    const t0 = 14.1 + k * 1.3;
    const w = walkerFront(t0).at;
    beat(s, t0, [w[0], w[1], 1.3], 'GW-3', 'signal', 0.7);
  }
  beat(s, 18.0, sensor('E-03'), 'GW-4', 'alert', 0.45);
  beat(s, 24.5, [29.2, 23.2, 3.6], 'GW-4', 'alert', 0.45);
  beat(s, 34.4, [29.2, 23.2, 3.6], 'GW-4', 'alert', 0.45);
  beat(s, 40.2, [30.6, 12.2, 3.2], 'GW-4', 'alert', 0.4);
  return s;
})();

/** Point along a polyline at progress p. */
export function along(path: P3[], p: number): P3 {
  const lens: number[] = [];
  let total = 0;
  for (let i = 1; i < path.length; i++) {
    const [a, b] = [path[i - 1], path[i]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    lens.push(l);
    total += l;
  }
  let d = clamp(p) * total;
  for (let i = 0; i < lens.length; i++) {
    if (d <= lens[i] || i === lens.length - 1) {
      const q = lens[i] ? d / lens[i] : 0;
      const [a, b] = [path[i], path[i + 1]];
      return [lerp(a[0], b[0], q), lerp(a[1], b[1], q), lerp(a[2], b[2], q)];
    }
    d -= lens[i];
  }
  return path[path.length - 1];
}

/* ───────── What the supervisor sees ───────── */

export function alertAt(t: number) {
  for (const c of CHAPTERS) if (c.alert && t >= c.alert.at && t < c.alert.until) return { chapter: c, ...c.alert };
  return null;
}

export const OK_TOAST = { title: 'All sensors in range', detail: '12 sensors reporting' };

/* ───────── Focus ───────── */

/** The part of the floor each chapter is about, as a box [x0, y0, x1, y1, height].
    Everything outside it dims while the chapter plays; the wide shots have none. */
export const FOCUS: Partial<Record<string, [number, number, number, number, number]>> = {
  climate: [9.4, -0.6, 20.6, 10.6, 3.4],
  tags: [1.2, 10.8, 30.2, 19.6, 2.6],
  ppe: [3, 12.2, 30, 23.8, 2.6],
  sop: [10.6, 12.6, 17.6, 19.4, 2.2],
  zones: [30.4, 11.4, 39.6, 22.4, 3.0],
};
export const FOCUS_DIM = 0.55; // outside drops to ~0.45 opacity

/** Where the focus is now and how strongly the outside is dimmed. Between two
    chapters the box glides with the camera's dolly; from and to the wide shots
    the dim eases in and out over 0.4 s. */
export function focusAt(t: number): { box: number[]; k: number } | null {
  const i = chapterIndexAt(t);
  const c = CHAPTERS[i];
  const box = FOCUS[c.id];
  if (!box) return null;
  const prev = i > 0 ? FOCUS[CHAPTERS[i - 1].id] : undefined;
  const next = i < CHAPTERS.length - 1 ? FOCUS[CHAPTERS[i + 1].id] : undefined;
  const p = camEase(seg(t, c.start, c.start + DOLLY));
  const now = prev ? box.map((v, j) => lerp(prev[j], v, p)) : box;
  const kIn = prev ? 1 : smooth(seg(t, c.start, c.start + 0.4));
  const kOut = next ? 1 : 1 - smooth(seg(t, c.end - 0.4, c.end));
  return { box: now, k: Math.min(kIn, kOut) };
}
