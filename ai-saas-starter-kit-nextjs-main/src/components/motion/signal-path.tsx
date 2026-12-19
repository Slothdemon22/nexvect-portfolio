'use client';

import { useEffect, useRef } from 'react';
import { useLoopActive } from './use-shown';

const TONES = { ok: 'var(--twin-blue)', alert: 'var(--twin-red)', neutral: 'var(--twin-mute)' } as const;
type Tone = keyof typeof TONES;

/**
 * A dashed signal line whose dashes flow toward its end. Use it inside an
 * <svg>. The flow pauses off screen and in hidden tabs, and stops with
 * reduced motion (the dashes stay).
 */
export function SignalPath({ d, tone = 'neutral', flow = true, strokeWidth = 1.2, dash = '4 4', opacity = 0.7 }: { d: string; tone?: Tone; flow?: boolean; strokeWidth?: number; dash?: string; opacity?: number }) {
  const ref = useRef<SVGPathElement>(null);
  const active = useLoopActive(ref);
  return (
    <path
      ref={ref}
      d={d}
      fill="none"
      stroke={TONES[tone]}
      strokeWidth={strokeWidth}
      strokeDasharray={dash}
      opacity={opacity}
      vectorEffect="non-scaling-stroke"
      className={flow ? 'signal-path' : undefined}
      data-paused={flow && !active ? '' : undefined}
      aria-hidden
    />
  );
}

/**
 * A packet: a small square with a short fading trail, moving along a path.
 * Either controlled (`progress`, 0 to 1) or looping on its own (`loop`, in
 * seconds per trip). The loop runs on requestAnimationFrame without React
 * re-renders, and pauses off screen, in hidden tabs and with reduced motion
 * (where the packet rests at the end of the path).
 */
export function Packet({ d, progress, loop, tone = 'ok', size = 5, trail = 3, delay = 0 }: { d: string; progress?: number; loop?: number; tone?: Tone; size?: number; trail?: number; delay?: number }) {
  const pathRef = useRef<SVGPathElement>(null);
  const groupRef = useRef<SVGGElement>(null);
  const partRefs = useRef<(SVGRectElement | null)[]>([]);
  const active = useLoopActive(groupRef);
  const len = useRef(0);
  const clock = useRef(-delay);

  const place = (p: number) => {
    const path = pathRef.current;
    if (!path) return;
    if (!len.current) len.current = path.getTotalLength();
    partRefs.current.forEach((el, i) => {
      if (!el) return;
      // the head is part 0; the trail follows a few steps behind
      const q = Math.max(0, Math.min(1, p - i * 0.025));
      const pt = path.getPointAtLength(q * len.current);
      const s = size * (1 - i * 0.18);
      el.setAttribute('x', (pt.x - s / 2).toFixed(2));
      el.setAttribute('y', (pt.y - s / 2).toFixed(2));
      el.setAttribute('opacity', String(p <= 0 || p >= 1 ? 0 : i === 0 ? 1 : 0.45 - i * 0.12));
    });
  };

  // Controlled.
  useEffect(() => {
    len.current = 0;
    if (progress !== undefined) place(progress);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [progress, d]);

  // Looping.
  useEffect(() => {
    if (progress !== undefined || !loop) return;
    if (!active) {
      place(0.999);
      return;
    }
    let raf = 0;
    let last = performance.now();
    const frame = (now: number) => {
      clock.current += Math.min(0.1, (now - last) / 1000);
      last = now;
      const p = clock.current < 0 ? 0 : (clock.current % loop) / loop;
      place(p);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, loop, progress, d]);

  return (
    <g ref={groupRef} aria-hidden>
      <path ref={pathRef} d={d} fill="none" stroke="none" />
      {Array.from({ length: trail + 1 }, (_, i) => (
        <rect
          key={i}
          ref={(el) => {
            partRefs.current[i] = el;
          }}
          width={size * (1 - i * 0.18)}
          height={size * (1 - i * 0.18)}
          fill={TONES[tone]}
          opacity={0}
        />
      ))}
    </g>
  );
}
