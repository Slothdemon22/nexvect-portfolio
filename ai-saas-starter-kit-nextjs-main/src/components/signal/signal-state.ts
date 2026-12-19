/* "Follow the signal": every part of the section is a pure function of one
   number, p, from 0 to 1. On wide screens p is the scroll position through the
   pinned section; on phones it steps forward as each layer comes into view. */

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const io = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const backOut = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2));
const lerp = (a: number, b: number, q: number) => a + (b - a) * q;

/** Scroll thresholds, in the order they happen. Listed in the delivery note. */
export const T = {
  idle: [0, 0.1],
  sensors: [0.1, 0.3],
  depart: 0.3,
  toGateway: [0.3, 0.45],
  gatewayHold: [0.45, 0.5],
  toPlatform: [0.5, 0.62],
  platform: [0.62, 0.72],
  second: [0.72, 0.8],
  alertLands: 0.8,
  fan: [0.82, 0.9],
  modules: [0.9, 1],
} as const;

/** One-shot moments: they replay only when p crosses them going forward. */
export const SHOTS = { blink: 0.12, gateway: 0.45, platform: 0.62, alert: 0.8, phone: 0.92 } as const;
export type ShotId = keyof typeof SHOTS;

export type Packet = { f: number; op: number; red: number; label?: string; labelOp?: number; dy?: number };

export type SignalState = {
  /** How awake each layer is, 0 grey to 1 lit. */
  w: [number, number, number, number];
  /** Chip stagger progress per layer. */
  chips: [number, number, number, number];
  sensorChip: number;
  converge: number;
  packets: Packet[];
  /** How far along the connector the line has drawn, 0 to 3 (one unit per gap). */
  line: number;
  points: number[];
  tile: number;
  rows: { time: string; text: string; alert?: boolean; enter: number }[];
  alert: number;
  phone: number;
  cam: number;
  tag: number;
  closing: number;
};

const BASE = [3.7, 3.9, 3.8, 4.0, 3.8];

export function signalAt(p: number): SignalState {
  const w0 = io(seg(p, 0.1, 0.2));
  const w1 = io(seg(p, 0.45, 0.52));
  const w2 = io(seg(p, 0.62, 0.7));
  const w3 = io(seg(p, 0.9, 0.97));

  const packets: Packet[] = [];
  // First reading: T-01 at 3.9°C, from the wall to the platform.
  if (p >= 0.22 && p < 0.66) {
    let f = 0;
    if (p >= 0.3 && p < 0.45) f = io(seg(p, 0.3, 0.45));
    else if (p >= 0.45 && p < 0.5) f = 1;
    else if (p >= 0.5) f = 1 + io(seg(p, 0.5, 0.62));
    packets.push({
      f,
      op: Math.min(seg(p, 0.22, 0.25), 1 - seg(p, 0.62, 0.66)),
      red: 0,
      label: '{id:T-01, t:3.9, rssi:-63}',
      labelOp: Math.min(seg(p, 0.28, 0.32), 1 - seg(p, 0.6, 0.64)),
    });
  }
  // Second reading: 8.4°C. It turns red on the way and lands above the limit.
  if (p >= 0.71 && p < 0.83) {
    const f = 2 * io(seg(p, 0.72, 0.8));
    packets.push({
      f,
      op: Math.min(seg(p, 0.71, 0.73), 1 - seg(p, 0.81, 0.83)),
      red: seg(f, 0.5, 1.1),
      label: '{id:T-01, t:8.4, rssi:-61}',
      labelOp: Math.min(seg(p, 0.72, 0.74), 1 - seg(p, 0.79, 0.81)),
    });
  }
  // The alert splits three ways: to the phone, the cameras and the tags.
  if (p >= 0.81 && p < 0.92) {
    const q = io(seg(p, 0.82, 0.9));
    for (const k of [-1, 0, 1]) {
      packets.push({ f: 2 + q, op: Math.min(seg(p, 0.81, 0.83), 1 - seg(p, 0.89, 0.92)), red: 1, dy: k * 16 * Math.sin(Math.PI * q) });
    }
  }

  let line = 0;
  if (p >= 0.3) line = p < 0.62 ? packets[0]?.f ?? 2 : 2;
  if (p >= 0.82) line = 2 + io(seg(p, 0.82, 0.9));

  const points = [...BASE];
  if (p >= 0.64) points.push(3.9);
  if (p >= 0.8) points.push(lerp(3.9, 8.4, io(seg(p, 0.8, 0.83))));

  const rows = [
    { time: '09:40:49', text: 'T-01  3.8°C', enter: 1 },
    { time: '09:40:58', text: 'T-01  3.8°C', enter: 1 },
    { time: '09:41:07', text: 'T-01  3.9°C', enter: seg(p, 0.65, 0.69) },
    { time: '09:41:16', text: 'T-01  8.4°C  above limit', alert: true, enter: seg(p, 0.81, 0.85) },
  ].filter((r) => r.enter > 0);

  return {
    w: [w0, w1, w2, w3],
    chips: [seg(p, 0.14, 0.26), seg(p, 0.47, 0.56), seg(p, 0.64, 0.72), seg(p, 0.92, 1)],
    sensorChip: backOut(seg(p, 0.16, 0.22)),
    converge: seg(p, 0.4, 0.46),
    packets,
    line,
    points,
    tile: io(seg(p, 0.64, 0.68)),
    rows,
    alert: p >= 0.8 ? 1 : 0,
    phone: io(seg(p, 0.92, 0.96)),
    cam: seg(p, 0.94, 0.97),
    tag: seg(p, 0.96, 0.99),
    closing: seg(p, 0.95, 0.99),
  };
}

/** Where p rests on phones once a layer has come into view. */
export const STACK_STOPS = [0.27, 0.505, 0.81, 1];
