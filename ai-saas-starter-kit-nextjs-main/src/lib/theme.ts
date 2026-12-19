'use client';

/* Light and dark: the one place that switches the theme and tells the page.

   setTheme() changes data-theme, saves the choice and announces it on a tiny
   bus with where the switch came from (the toggle's centre), the reveal's
   radius and duration, so anything on the page can time itself to the
   circle: the hero lamps, the readings strip's dots. Other tabs follow via the
   storage event, without animation. */

import { useEffect, useState } from 'react';

export type Theme = 'light' | 'dark';
export type ThemeEvent = {
  theme: Theme;
  /** Viewport point the reveal grows from. */
  origin?: { x: number; y: number };
  /** Radius the circle reaches (to the farthest corner), in px. */
  radius?: number;
  /** Reveal length in ms. */
  duration?: number;
  /** performance.now() at the start of the switch. */
  at: number;
  animated: boolean;
};

const listeners = new Set<(e: ThemeEvent) => void>();
let last: ThemeEvent | null = null;

export const currentTheme = (): Theme => (typeof document !== 'undefined' && document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');

export function applyTheme(theme: Theme, persist = true) {
  document.documentElement.dataset.theme = theme;
  if (!persist) return;
  try {
    localStorage.setItem('theme', theme);
  } catch {
    // Private mode: the choice lasts for this visit.
  }
}

export function announceTheme(e: ThemeEvent) {
  last = e;
  listeners.forEach((f) => f(e));
}

export function onTheme(fn: (e: ThemeEvent) => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

/** The current theme and the last switch, kept up to date (other tabs included). */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>('light');
  const [event, setEvent] = useState<ThemeEvent | null>(null);
  useEffect(() => {
    setTheme(currentTheme());
    setEvent(last);
    const mo = new MutationObserver(() => setTheme(currentTheme()));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    const off = onTheme(setEvent);
    return () => {
      mo.disconnect();
      off();
    };
  }, []);
  return { theme, event };
}

/** Easing of the reveal circle, so listeners can find when it reaches a point. */
export const revealEase = (p: number) => {
  // cubic-bezier(0.16, 1, 0.3, 1), solved numerically
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 24; i++) {
    const s = (lo + hi) / 2;
    const x = 3 * (1 - s) * (1 - s) * s * 0.16 + 3 * (1 - s) * s * s * 0.3 + s * s * s;
    if (x < p) lo = s;
    else hi = s;
  }
  const s = (lo + hi) / 2;
  return 3 * (1 - s) * (1 - s) * s * 1 + 3 * (1 - s) * s * s * 1 + s * s * s;
};

/** Seconds into the reveal at which the circle's edge reaches a point `d` px from the origin. */
export function reachTime(d: number, radius: number, duration: number) {
  const target = Math.min(1, d / radius);
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 20; i++) {
    const m = (lo + hi) / 2;
    if (revealEase(m) < target) lo = m;
    else hi = m;
  }
  return ((lo + hi) / 2) * (duration / 1000);
}
