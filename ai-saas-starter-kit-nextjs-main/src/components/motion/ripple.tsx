'use client';

import { useRef, type CSSProperties } from 'react';
import { useLoopActive } from './use-shown';

const TONES = { ok: 'var(--twin-blue)', alert: 'var(--twin-red)', neutral: 'var(--twin-mute)' } as const;

/**
 * Rings that grow out of a point and fade: a gateway's pulse, a ping. Use it
 * inside an <svg>. `count` rings share one `interval` cycle, evenly spaced.
 * Pauses off screen and in hidden tabs; nothing shows with reduced motion.
 */
export function Ripple({ cx, cy, r = 18, count = 2, interval = 1.8, tone = 'ok', strokeWidth = 1 }: { cx: number; cy: number; r?: number; count?: number; interval?: number; tone?: keyof typeof TONES; strokeWidth?: number }) {
  const ref = useRef<SVGGElement>(null);
  const active = useLoopActive(ref);
  return (
    <g ref={ref} data-paused={active ? undefined : ''} aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <circle
          key={i}
          className="ripple-ring"
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke={TONES[tone]}
          strokeWidth={strokeWidth}
          vectorEffect="non-scaling-stroke"
          style={{ '--ripple-dur': `${interval}s`, animationDelay: `${(-i * interval) / count}s` } as CSSProperties}
        />
      ))}
    </g>
  );
}
