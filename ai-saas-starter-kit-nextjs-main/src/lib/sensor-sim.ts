/* A small, seeded simulation of the site's sensors, shared by the readings
   strip and the platform section, plus a tiny event bus the hero film uses to
   tell everyone else when its cold room crosses the limit. Values drift
   realistically around a base, update every 2–4 s per sensor (never in sync),
   and now and then one sensor runs above its limit for a few seconds. All
   sample data: nothing here talks to real hardware. */

export type SensorDef = {
  id: string;
  loc: string;
  base: number;
  /** Size of the normal drift. */
  amp: number;
  limit: number;
  /** Above the limit is bad by default; freezers alarm when they get warmer too. */
  gw: string;
  rssi: number;
  /** Takes part in the occasional limit excursions. */
  events?: boolean;
  /** Stays above its limit (the platform section's chiller 2 story). */
  stuckHigh?: boolean;
};
export type GatewayDef = { id: string; gateway: true; sensors: number };

export const SENSORS: SensorDef[] = [
  { id: 'T-01', loc: 'cold room', base: 3.9, amp: 0.12, limit: 8, gw: 'GW-2', rssi: -61 },
  { id: 'T-02', loc: 'freezer', base: -18.4, amp: 0.25, limit: -15, gw: 'GW-1', rssi: -58 },
  { id: 'E-03', loc: 'dry store', base: 21.4, amp: 0.3, limit: 30, gw: 'GW-1', rssi: -63 },
  { id: 'T-03', loc: 'chiller 1', base: 3.6, amp: 0.15, limit: 8, gw: 'GW-2', rssi: -66, events: true },
  { id: 'E-04', loc: 'pallet, dock', base: 14.6, amp: 0.25, limit: 18, gw: 'GW-4', rssi: -61, events: true },
  { id: 'E-06', loc: 'loading bay', base: 17.9, amp: 0.3, limit: 24, gw: 'GW-4', rssi: -70, events: true },
  { id: 'T-05', loc: 'chiller 2', base: 9.1, amp: 0.12, limit: 8, gw: 'GW-3', rssi: -64, stuckHigh: true },
];
export const GATEWAYS: GatewayDef[] = [
  { id: 'GW-2', gateway: true, sensors: 14 },
  { id: 'GW-3', gateway: true, sensors: 11 },
];
export const sensorDef = (id: string) => SENSORS.find((s) => s.id === id);

export type Reading = {
  value: number;
  spark: number[];
  /** Counts updates, so the UI can pulse once per update. */
  n: number;
  alert: boolean;
  lastAt: number;
  /** Gateways: which of the three signal bars are lit. */
  bars?: number;
};

/* ───────── Seeded randomness ───────── */
let seed = 20261219;
const rnd = () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};
const gauss = () => (rnd() + rnd() + rnd() - 1.5) / 1.5;
const round1 = (v: number) => Math.round(v * 10) / 10;

/* ───────── Store: one entry per sensor, one set of listeners per sensor ───────── */
const state = new Map<string, Reading>();
const listeners = new Map<string, Set<() => void>>();

function init() {
  if (state.size) return;
  for (const s of SENSORS) {
    let v = s.base;
    const spark: number[] = [];
    for (let i = 0; i < 20; i++) {
      v += (s.base - v) * 0.3 + gauss() * s.amp;
      spark.push(round1(v));
    }
    state.set(s.id, { value: round1(v), spark, n: 0, alert: !!s.stuckHigh, lastAt: Date.now() });
  }
  for (const g of GATEWAYS) state.set(g.id, { value: g.sensors, spark: [], n: 0, alert: false, lastAt: Date.now(), bars: 3 });
}
init();

export function getReading(id: string): Reading {
  return state.get(id)!;
}
export function subscribe(id: string, fn: () => void) {
  if (!listeners.has(id)) listeners.set(id, new Set());
  listeners.get(id)!.add(fn);
  return () => listeners.get(id)!.delete(fn);
}
function set(id: string, next: Reading) {
  state.set(id, next);
  listeners.get(id)?.forEach((f) => f());
}

/* ───────── Excursions: a sensor climbs over its limit, holds, recovers ───────── */
type Excursion = { id: string; step: number; peakAt: number; endAt: number };
let excursion: Excursion | null = null;
let nextExcursionAt = 0;
let excursionTurn = 1; // the first event lands on E-04, mid-strip
const EVENT_SENSORS = SENSORS.filter((s) => s.events);

/* ───────── The hero's cold room, when it is on screen ───────── */
let heroT01: { value: number; alert: boolean } | null = null;

/** Called by the hero film: its T-01 reading and whether its alert is up. */
export function publishHeroT01(value: number, alert: boolean) {
  const prev = heroT01;
  heroT01 = { value: round1(value), alert };
  // The alert changes the chip at the same moment; the value follows on its own beat.
  if (!prev || prev.alert !== alert) tick('T-01', true);
}

function nextValue(s: SensorDef, r: Reading, now: number): { value: number; alert: boolean } {
  if (s.id === 'T-01' && heroT01) return { value: heroT01.value, alert: heroT01.alert };
  if (s.stuckHigh) {
    const v = r.value + (s.base - r.value) * 0.3 + gauss() * s.amp;
    return { value: round1(v), alert: true };
  }
  if (excursion && excursion.id === s.id) {
    const peak = s.limit + (s.limit >= 0 ? 1.2 : 1.5);
    if (now < excursion.peakAt) {
      // climbing, over three updates
      excursion.step++;
      const v = r.value + (peak - r.value) * Math.min(1, excursion.step / 3);
      return { value: round1(v), alert: v > s.limit };
    }
    if (now < excursion.endAt) return { value: round1(peak + gauss() * s.amp), alert: true };
    // recovering
    excursion = null;
    const v = s.base + (peak - s.base) * 0.35;
    return { value: round1(v), alert: false };
  }
  const v = r.value + (s.base - r.value) * 0.28 + gauss() * s.amp;
  return { value: round1(v), alert: false };
}

function tick(id: string, immediate = false) {
  const r = state.get(id);
  if (!r) return;
  const now = Date.now();
  const g = GATEWAYS.find((x) => x.id === id);
  if (g) {
    // Gateways: a bar flickers now and then.
    set(id, { ...r, n: r.n + 1, lastAt: now, bars: rnd() < 0.3 ? 2 : 3 });
    return;
  }
  const s = sensorDef(id)!;
  const { value, alert } = nextValue(s, r, now);
  if (immediate && value === r.value && alert === r.alert) return;
  set(id, { value, alert, spark: [...r.spark.slice(1), value], n: r.n + 1, lastAt: now });
}

/* ───────── Clock: runs only while something on screen is watching ───────── */
let users = 0;
const timers = new Map<string, number>();

function schedule(id: string) {
  const ms = 2000 + rnd() * 2000;
  timers.set(
    id,
    window.setTimeout(() => {
      tick(id);
      schedule(id);
    }, ms)
  );
}

let eventTimer = 0;
function scheduleExcursion() {
  const wait = 20000 + rnd() * 10000;
  nextExcursionAt = Date.now() + wait;
  eventTimer = window.setTimeout(() => {
    if (!excursion && EVENT_SENSORS.length) {
      const s = EVENT_SENSORS[excursionTurn++ % EVENT_SENSORS.length];
      const now = Date.now();
      // About 8 s of climbing (three updates), then about 6 s above the limit.
      excursion = { id: s.id, step: 0, peakAt: now + 8000, endAt: now + 14000 };
    }
    scheduleExcursion();
  }, wait);
}

/** Start the simulation for one consumer. Returns a stop function. */
export function startSimulation() {
  users++;
  if (users === 1) {
    for (const id of state.keys()) schedule(id);
    scheduleExcursion();
  }
  return () => {
    users--;
    if (users === 0) {
      timers.forEach((t) => window.clearTimeout(t));
      timers.clear();
      window.clearTimeout(eventTimer);
    }
  };
}

/** For a first event soon after load, so visitors see one without waiting half a minute. */
export function primeExcursion(inMs: number) {
  if (excursion || !EVENT_SENSORS.length) return;
  window.setTimeout(() => {
    if (excursion) return;
    const s = EVENT_SENSORS[excursionTurn++ % EVENT_SENSORS.length];
    const now = Date.now();
    excursion = { id: s.id, step: 0, peakAt: now + 8000, endAt: now + 14000 };
  }, inMs);
  void nextExcursionAt;
}
