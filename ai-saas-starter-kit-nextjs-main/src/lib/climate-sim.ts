/**
 * The story the hero animation tells, as pure functions of time.
 *
 * A pallet leaves a cold room, the door is left open, the room warms past its
 * limit, an alert goes out, the door closes and the room recovers. Everything
 * on screen (door, pallet, readouts, chart) is derived from these functions,
 * so the picture and the numbers can never disagree.
 *
 * Time is in seconds and loops every PERIOD.
 */

export const PERIOD = 20;
export const LIMIT = 8;

/** Gateways along the ceiling, by x position in the scene. */
export const GATEWAYS = { dry: 150, cold: 496, dock: 592 } as const;
export const DOOR_X = 544;

const TAU = Math.PI * 2;
/** A sine that completes a whole number of cycles per loop, so the loop has no seam. */
const wave = (t: number, cycles: number, phase = 0) => Math.sin((TAU * cycles * t) / PERIOD + phase);
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const wrap = (t: number) => ((t % PERIOD) + PERIOD) % PERIOD;

const DOOR_OPENS = 4;
const DOOR_CLOSES = 13;
const DOOR_TRAVEL = 0.8;

/** 0 = closed, 1 = fully open. */
export function door(t: number) {
  if (t < DOOR_OPENS) return 0;
  if (t < DOOR_OPENS + DOOR_TRAVEL) return ease((t - DOOR_OPENS) / DOOR_TRAVEL);
  if (t < DOOR_CLOSES) return 1;
  if (t < DOOR_CLOSES + DOOR_TRAVEL) return 1 - ease((t - DOOR_CLOSES) / DOOR_TRAVEL);
  return 0;
}

/** Whole seconds the door has been open, or null while it is shut. */
export function doorOpenFor(t: number) {
  return t >= DOOR_OPENS + DOOR_TRAVEL / 2 && t < DOOR_CLOSES + DOOR_TRAVEL / 2
    ? Math.floor(t - DOOR_OPENS - DOOR_TRAVEL / 2)
    : null;
}

const COLD_BASE = 3.9;
const WARM_FROM = DOOR_OPENS + 0.4;
const COOL_FROM = DOOR_CLOSES + 0.4;
const warmCurve = (t: number) => COLD_BASE + (9 - COLD_BASE) * (1 - Math.exp(-(t - WARM_FROM) / 2.95));

/** T-01: the temperature sensor fixed in the cold room. Degrees Celsius. */
export function coldRoom(t: number) {
  const ripple = 0.07 * wave(t, 7) + 0.04 * wave(t, 17, 1);
  if (t < WARM_FROM) return COLD_BASE + ripple;
  if (t < COOL_FROM) return warmCurve(t) + ripple * 0.5;
  return COLD_BASE + (warmCurve(COOL_FROM) - COLD_BASE) * Math.exp(-(t - COOL_FROM) / 1.6) + ripple;
}

const PALLET_FROM = 452;
const PALLET_TO = 664;
const PALLET_LEAVES = 5.2;
const PALLET_ARRIVES = 9.4;

function palletX(t: number) {
  return PALLET_FROM + (PALLET_TO - PALLET_FROM) * ease(clamp01((t - PALLET_LEAVES) / (PALLET_ARRIVES - PALLET_LEAVES)));
}

/** The moment the pallet passes the door, found once by stepping through the loop. */
const CROSSES_AT = (() => {
  for (let t = PALLET_LEAVES; t < PALLET_ARRIVES; t += 0.02) if (palletX(t) >= DOOR_X) return t;
  return PALLET_ARRIVES;
})();

/** Small, repeatable jitter for signal strength: changes twice a second. */
const jitter = (t: number, seed: number) => Math.round(Math.sin(Math.floor(t * 2) * 12.9898 + seed) * 1.4);

/** E-02: the environmental sensor riding the pallet. Reports temperature, signal strength and location. */
export function pallet(t: number) {
  const x = palletX(t);
  const inCold = x < DOOR_X;
  const gatewayX = inCold ? GATEWAYS.cold : GATEWAYS.dock;
  const temp = inCold
    ? 4.2 + 0.06 * wave(t, 9, 2)
    : 4.2 + (15.4 - 4.2) * (1 - Math.exp(-(t - CROSSES_AT) / 4.2)) + 0.08 * wave(t, 11);
  return {
    x,
    temp,
    zone: inCold ? 'cold room' : 'dock',
    gatewayX,
    rssi: -Math.round(52 + Math.abs(x - gatewayX) * 0.16) + jitter(t, 3),
    /** Fades out at the end of the loop and back in at the start, where a new pallet is waiting. */
    opacity: clamp01(t / 0.6) * clamp01((PERIOD - t) / 0.7),
  };
}

/** E-03: an environmental sensor fixed in the dry store. */
export function dryStore(t: number) {
  return { temp: 21.4 + 0.15 * wave(t, 3) + 0.05 * wave(t, 13, 2), rssi: -63 + jitter(t, 7) };
}

export const overLimit = (t: number) => coldRoom(t) >= LIMIT;
export const fmt = (v: number) => `${v.toFixed(1)}°C`;
