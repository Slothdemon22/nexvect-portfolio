/* Small timing helpers for the twin. Everything is a pure function of the clock t. */

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
/** Progress of t through [a, b], clamped to 0..1. */
export const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
/** Rises over [a, a+inD], holds, falls over [b-outD, b]. */
export const win = (t: number, a: number, b: number, inD = 0.4, outD = 0.4) =>
  Math.min(smooth(seg(t, a, a + inD)), 1 - smooth(seg(t, b - outD, b)));

export const smooth = (p: number) => p * p * (3 - 2 * p);
export const easeOut = (p: number) => 1 - Math.pow(1 - p, 3);
export const easeInOut = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
/** Overshoots a little, then settles: for things that pop up. */
export const backOut = (p: number) => {
  const c = 1.7;
  return p <= 0 ? 0 : p >= 1 ? 1 : 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2);
};

/** CSS cubic-bezier as a function, solved with Newton's method. */
export function bezier(x1: number, y1: number, x2: number, y2: number) {
  const bx = (s: number) => 3 * x1 * s * (1 - s) ** 2 + 3 * x2 * s * s * (1 - s) + s ** 3;
  const by = (s: number) => 3 * y1 * s * (1 - s) ** 2 + 3 * y2 * s * s * (1 - s) + s ** 3;
  const dx = (s: number) => 3 * x1 * (1 - s) ** 2 + 6 * (x2 - x1) * s * (1 - s) + 3 * (1 - x2) * s * s;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let s = x;
    for (let i = 0; i < 6; i++) {
      const d = dx(s);
      if (Math.abs(d) < 1e-6) break;
      s -= (bx(s) - x) / d;
      s = clamp(s);
    }
    return by(s);
  };
}

/** The one easing for camera moves. */
export const camEase = bezier(0.16, 1, 0.3, 1);

/** Stable pseudo-random number in 0..1 for an integer seed. */
export const rand = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
