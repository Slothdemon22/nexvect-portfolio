'use client';

import { useEffect, useRef, useState } from 'react';

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const easeOut = (p: number) => 1 - Math.pow(1 - p, 3);
export const expoOut = (p: number) => (p >= 1 ? 1 : 1 - Math.pow(2, -10 * p));

/** Long enough that every row's sequence has finished: the "final state". */
export const END = 30;

/**
 * Seconds since a row became active, after `delay`. 0 while inactive. One
 * requestAnimationFrame loop, and only for the active row, so only the hovered
 * row animates. With reduced motion an active row jumps to its final state.
 */
export function useRowClock(active: boolean, reduced: boolean, delay = 0) {
  const [t, setT] = useState(0);
  const start = useRef(0);
  useEffect(() => {
    if (!active) {
      setT(0);
      return;
    }
    if (reduced) {
      setT(END);
      return;
    }
    start.current = performance.now() + delay * 1000;
    let raf = 0;
    const frame = (now: number) => {
      setT(Math.max(0, (now - start.current) / 1000));
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [active, reduced, delay]);
  return t;
}
