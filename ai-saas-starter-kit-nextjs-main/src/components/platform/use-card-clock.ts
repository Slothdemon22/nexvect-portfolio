'use client';

/* One clock per card. The card plays its "it's working" sequence once when
   about 40% of it is in view, then drops into a calm idle loop. Hovering
   replays the sequence at double speed and runs the idle 1.5× faster.
   Nothing runs while the card is off screen or the tab is hidden. With
   reduced motion the card shows the end of its sequence and stays still. */

import { useEffect, useRef, useState } from 'react';
import { useReducedMotionSafe } from '@/lib/use-reduced';
import { startSimulation } from '@/lib/sensor-sim';

export type CardClock = {
  /** Seconds into the sequence; equals `duration` once it has played. */
  seq: number;
  /** Seconds of idle time since the sequence finished. */
  idle: number;
  hovered: boolean;
  reduced: boolean;
  /** True once the card has come into view (or with reduced motion). */
  started: boolean;
  bind: {
    onPointerEnter: () => void;
    onPointerLeave: () => void;
    onFocus: () => void;
    onBlur: () => void;
  };
};

export function useCardClock(ref: React.RefObject<HTMLElement | null>, duration: number, opts: { delay?: number; sim?: boolean } = {}): CardClock {
  const reduced = useReducedMotionSafe();
  const [mounted, setMounted] = useState(false);
  const [inView, setInView] = useState(false);
  const [started, setStarted] = useState(false);
  const [visible, setVisible] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [, setTick] = useState(0);
  const seq = useRef(0);
  const idle = useRef(0);
  const delayLeft = useRef(opts.delay ?? 0);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        setInView(e.isIntersecting);
        if (e.isIntersecting) setStarted(true);
      },
      { threshold: 0.4 }
    );
    io.observe(el);
    const onVis = () => setVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVis);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [ref]);

  // Live sensor values only while someone can see them.
  useEffect(() => {
    if (!opts.sim || !inView || !visible) return;
    return startSimulation();
  }, [opts.sim, inView, visible]);

  const running = mounted && started && inView && visible && !reduced;
  useEffect(() => {
    if (!running) return;
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (delayLeft.current > 0) delayLeft.current -= dt;
      else if (seq.current < duration) seq.current = Math.min(duration, seq.current + dt * (hovered ? 2 : 1));
      else idle.current += dt * (hovered ? 1.5 : 1);
      setTick((n) => (n + 1) % 1e6);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [running, hovered, duration]);

  const enter = () => {
    setHovered(true);
    if (!reduced && seq.current >= duration) seq.current = 0; // replay, faster
  };
  const leave = () => setHovered(false);

  // Before hydration (and with reduced motion) show the finished picture.
  const atEnd = !mounted || reduced;
  return {
    seq: atEnd ? duration : seq.current,
    idle: atEnd ? 0 : idle.current,
    hovered,
    reduced,
    started: atEnd || started,
    bind: { onPointerEnter: enter, onPointerLeave: leave, onFocus: enter, onBlur: leave },
  };
}

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const easeOut = (p: number) => 1 - Math.pow(1 - p, 3);
export const easeInOut = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
export const backOut = (p: number) => (p <= 0 ? 0 : p >= 1 ? 1 : 1 + 2.4 * Math.pow(p - 1, 3) + 1.4 * Math.pow(p - 1, 2));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

export const C = {
  ink: 'var(--twin-ink)',
  mute: 'var(--twin-mute)',
  blue: 'var(--twin-blue)',
  deep: 'var(--twin-deep)',
  red: 'var(--twin-red)',
  ok: 'var(--twin-ok)',
  fill: 'var(--twin-fill)',
  card: 'var(--twin-card)',
  line: 'var(--twin-line)',
  faint: 'var(--twin-faint)',
  blueSoft: 'var(--twin-blue-soft)',
  redSoft: 'var(--twin-red-soft)',
  ground: 'var(--twin-ground)',
  mono: 'var(--font-mono)',
};
