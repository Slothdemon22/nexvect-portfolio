/* The site's one live data source: a small, seeded simulation of the sensors
   and gateways, with one shared clock and one alert bus.

   - One clock. A single interval advances simulated time and is skipped while
     the tab is hidden, so nothing drifts or piles up in the background. It
     only runs while at least one component on screen uses the simulation.
   - Per-sensor subscriptions. Components subscribe to the sensors they show
     (useReading), so an update re-renders only those components.
   - Scripted events. Now and then one sensor runs over its limit: the cold
     room's door is left open (T-01), the line 2 machine runs hot (E-03), a
     chiller, dock or loading bay drifts warm (T-03, E-04, E-06). Chiller 2
     (T-05) is above its limit the whole time: that is the platform section's
     story.
   - The alert bus. Every time a reading crosses its limit, "alert:start" goes
     out with the sensor's id; when it comes back, "alert:end". The hero, the
     readings strip and the platform tiles all react to the same message.
   - Drivers. While the hero film is on screen it owns T-01 and E-03 (its
     story decides when the door opens and the machine heats up) and pushes
     those values in with drive(); the scripted events skip them.

   All sample data: nothing here talks to real hardware. */

import { useEffect, useSyncExternalStore } from 'react';

export type SensorDef = {
  id: string;
  loc: string;
  base: number;
  /** Size of the normal drift. */
  amp: number;
  limit: number;
  gw: string;
  rssi: number;
  /** Peak of this sensor's scripted event, if it has one. */
  eventPeak?: number;
  /** Stays above its limit (the platform section's chiller 2 story). */
  stuckHigh?: boolean;
};
export type GatewayDef = { id: string; gateway: true; sensors: number };

export const SENSORS: SensorDef[] = [
  { id: 'T-01', loc: 'cold room', base: 3.9, amp: 0.12, limit: 8, gw: 'GW-2', rssi: -61, eventPeak: 8.9 },
  { id: 'T-02', loc: 'freezer', base: -18.4, amp: 0.25, limit: -15, gw: 'GW-1', rssi: -58 },
  { id: 'E-05', loc: 'dry store', base: 21.4, amp: 0.3, limit: 30, gw: 'GW-1', rssi: -63 },
  { id: 'E-02', loc: 'prep room', base: 11.8, amp: 0.2, limit: 16, gw: 'GW-1', rssi: -59 },
  { id: 'E-03', loc: 'machine, line 2', base: 24.2, amp: 0.3, limit: 35, gw: 'GW-4', rssi: -67, eventPeak: 38.2 },
  { id: 'T-03', loc: 'chiller 1', base: 3.6, amp: 0.15, limit: 8, gw: 'GW-2', rssi: -66, eventPeak: 9.2 },
  { id: 'E-04', loc: 'pallet, dock', base: 14.6, amp: 0.25, limit: 18, gw: 'GW-4', rssi: -61, eventPeak: 19.2 },
  { id: 'E-06', loc: 'loading bay', base: 17.9, amp: 0.3, limit: 24, gw: 'GW-4', rssi: -70, eventPeak: 25.2 },
  { id: 'T-05', loc: 'chiller 2', base: 9.1, amp: 0.12, limit: 8, gw: 'GW-3', rssi: -64, stuckHigh: true },
];
export const GATEWAYS: GatewayDef[] = [
  { id: 'GW-1', gateway: true, sensors: 9 },
  { id: 'GW-2', gateway: true, sensors: 14 },
  { id: 'GW-3', gateway: true, sensors: 11 },
  { id: 'GW-4', gateway: true, sensors: 7 },
];
export const sensorDef = (id: string) => SENSORS.find((s) => s.id === id);
export const gatewayDef = (id: string) => GATEWAYS.find((g) => g.id === id);

export type Reading = {
  value: number;
  spark: number[];
  /** Counts updates, so the UI can pulse once per update. */
  n: number;
  alert: boolean;
  /** Wall-clock time of the last update, for "last reading 3s ago". */
  lastAt: number;
  /** Gateways: how many of the three signal bars are lit. */
  bars?: number;
};

/* ───────── Seeded randomness: the same story on every visit ───────── */
let seed = 20261219;
const rnd = () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};
const gauss = () => (rnd() + rnd() + rnd() - 1.5) / 1.5;
const round1 = (v: number) => Math.round(v * 10) / 10;

/* ───────── Alert bus ───────── */
export type AlertEvent = { type: 'alert:start' | 'alert:end'; id: string; value: number };
const alertListeners = new Set<(e: AlertEvent) => void>();

/** Listen for alerts starting and ending. Returns an unsubscribe function. */
export function onAlert(fn: (e: AlertEvent) => void) {
  alertListeners.add(fn);
  return () => {
    alertListeners.delete(fn);
  };
}

/* ───────── Store: one entry per sensor, one set of listeners per sensor ───────── */
const state = new Map<string, Reading>();
const listeners = new Map<string, Set<() => void>>();

/** Sensors whose alert is up right now, for components that mount mid-alert. */
export const activeAlerts = () => [...state.entries()].filter(([, r]) => r.alert).map(([id]) => id);

function init() {
  if (state.size) return;
  const now = Date.now();
  for (const s of SENSORS) {
    let v = s.base;
    const spark: number[] = [];
    for (let i = 0; i < 20; i++) {
      v += (s.base - v) * 0.3 + gauss() * s.amp;
      spark.push(round1(v));
    }
    state.set(s.id, { value: round1(v), spark, n: 0, alert: !!s.stuckHigh, lastAt: now });
  }
  for (const g of GATEWAYS) state.set(g.id, { value: g.sensors, spark: [], n: 0, alert: false, lastAt: now, bars: 3 });
}
init();

export function getReading(id: string): Reading {
  return state.get(id)!;
}
export function subscribe(id: string, fn: () => void) {
  if (!listeners.has(id)) listeners.set(id, new Set());
  listeners.get(id)!.add(fn);
  return () => {
    listeners.get(id)!.delete(fn);
  };
}
function set(id: string, next: Reading) {
  const prev = state.get(id);
  state.set(id, next);
  listeners.get(id)?.forEach((f) => f());
  if (prev && prev.alert !== next.alert) {
    const e: AlertEvent = { type: next.alert ? 'alert:start' : 'alert:end', id, value: next.value };
    alertListeners.forEach((f) => f(e));
  }
}

/* ───────── Drivers: the hero owns T-01 and E-03 while it is on screen ───────── */
const drivers = new Map<string, { value: number; alert: boolean }>();

/** Push a reading in from outside (the hero film). The alert flips at once; the value follows on its own beat. */
export function drive(id: string, value: number, alert: boolean) {
  const prev = drivers.get(id);
  drivers.set(id, { value: round1(value), alert });
  if (!prev || prev.alert !== alert) tick(id, true);
}
/** Hand a sensor back to the simulation. */
export function release(id: string) {
  if (!drivers.delete(id)) return;
  tick(id, true);
}

/* ───────── Scripted events: a sensor climbs over its limit, holds, recovers ───────── */
type Excursion = { id: string; step: number; peakAt: number; endAt: number };
let excursion: Excursion | null = null;
/** The order events come in. The first lands on E-04, mid-strip. */
const SCRIPT = ['E-04', 'T-01', 'E-06', 'E-03', 'T-03'];
let scriptTurn = 0;

function startNextEvent() {
  if (excursion) return;
  for (let i = 0; i < SCRIPT.length; i++) {
    const id = SCRIPT[scriptTurn++ % SCRIPT.length];
    if (drivers.has(id)) continue; // the hero is telling that story itself
    // About 8 s of climbing (three updates), then about 6 s above the limit.
    excursion = { id, step: 0, peakAt: simTime + 8000, endAt: simTime + 14000 };
    return;
  }
}

function nextValue(s: SensorDef, r: Reading): { value: number; alert: boolean } {
  const driven = drivers.get(s.id);
  if (driven) return driven;
  if (s.stuckHigh) {
    const v = r.value + (s.base - r.value) * 0.3 + gauss() * s.amp;
    return { value: round1(v), alert: true };
  }
  if (excursion && excursion.id === s.id) {
    const peak = s.eventPeak ?? s.limit + 1.2;
    if (simTime < excursion.peakAt) {
      excursion.step++;
      const v = r.value + (peak - r.value) * Math.min(1, excursion.step / 3);
      return { value: round1(v), alert: v > s.limit };
    }
    if (simTime < excursion.endAt) return { value: round1(peak + gauss() * s.amp * 0.5), alert: true };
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
  if (gatewayDef(id)) {
    set(id, { ...r, n: r.n + 1, lastAt: now, bars: rnd() < 0.3 ? 2 : 3 });
    return;
  }
  const s = sensorDef(id)!;
  const { value, alert } = nextValue(s, r);
  if (immediate && value === r.value && alert === r.alert) return;
  set(id, { value, alert, spark: [...r.spark.slice(1), value], n: r.n + 1, lastAt: now });
}

/* ───────── The one clock ─────────
   Simulated time only moves while the tab is visible. Each sensor updates
   every 2 to 4 s of simulated time, never in step; an event every 20 to 30 s. */
let simTime = 0;
let lastWall = 0;
let interval = 0;
const due = new Map<string, number>();
let nextEventAt = 0;
const STEP_MS = 200;

function clockTick() {
  const wall = performance.now();
  const dt = Math.min(1000, wall - lastWall);
  lastWall = wall;
  if (document.hidden) return;
  simTime += dt;
  for (const [id, at] of due) {
    if (simTime >= at) {
      tick(id);
      due.set(id, simTime + 2000 + rnd() * 2000);
    }
  }
  if (simTime >= nextEventAt) {
    startNextEvent();
    nextEventAt = simTime + 20000 + rnd() * 10000;
  }
}

let users = 0;

/** Start the simulation for one consumer. Returns a stop function. Prefer the useSimulation hook. */
export function startSimulation() {
  users++;
  if (users === 1) {
    lastWall = performance.now();
    for (const id of state.keys()) if (!due.has(id)) due.set(id, simTime + 2000 + rnd() * 2000);
    if (!nextEventAt) nextEventAt = simTime + 20000 + rnd() * 10000;
    interval = window.setInterval(clockTick, STEP_MS);
  }
  return () => {
    users--;
    if (users === 0) window.clearInterval(interval);
  };
}

/** Bring the next event forward, so visitors see one without waiting half a minute. */
export function primeExcursion(inMs: number) {
  if (excursion) return;
  nextEventAt = Math.min(nextEventAt || Infinity, simTime + inMs);
}

/** Give one story the floor: a running event recovers at its next update, and
    the next one waits at least `ms`. The platform panel calls this while
    chiller 2 (T-05) climbs over its limit, so two sensors are not red together for long. */
export function holdEvents(ms: number) {
  if (excursion) {
    excursion.peakAt = Math.min(excursion.peakAt, simTime);
    excursion.endAt = Math.min(excursion.endAt, simTime);
  }
  nextEventAt = Math.max(nextEventAt, simTime + ms);
}

/* ───────── React ───────── */

/** Keeps the clock running while the calling component is mounted. */
export function useSimulation(enabled = true) {
  useEffect(() => (enabled ? startSimulation() : undefined), [enabled]);
}

/** One sensor's live reading; re-renders only when that sensor updates. */
export function useReading(id: string) {
  return useSyncExternalStore(
    (f) => subscribe(id, f),
    () => getReading(id),
    () => getReading(id)
  );
}

/** Runs fn on every alert start or end while the component is mounted. Pass a stable function. */
export function useAlerts(fn: (e: AlertEvent) => void) {
  useEffect(() => onAlert(fn), [fn]);
}
