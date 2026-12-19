'use client';

import { useRef, type CSSProperties } from 'react';
import { useReducedMotionSafe } from '@/lib/use-reduced';
import { useShown } from './use-shown';

const TONES = { ok: 'var(--twin-blue)', alert: 'var(--twin-red)', neutral: 'var(--twin-mute)' } as const;

/**
 * A small line of recent readings. It draws itself in when it first comes
 * into view; after that, each new point slides the line one step to the left.
 * Pass `n` (an update counter) so it knows when a point arrived. Colours come
 * from the theme variables, so it follows light and dark.
 */
export function Sparkline({
  points,
  n = 0,
  tone = 'ok',
  width = 40,
  height = 10,
  dot = true,
  self = false,
  className,
}: {
  points: number[];
  n?: number;
  tone?: keyof typeof TONES;
  width?: number;
  height?: number;
  dot?: boolean;
  self?: boolean;
  className?: string;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const shown = useShown(ref, { self, amount: 'some' });
  const reduced = useReducedMotionSafe();
  const min = Math.min(...points);
  const max = Math.max(...points);
  const span = Math.max(0.6, max - min);
  const step = (width - 2) / Math.max(1, points.length - 1);
  const y = (v: number) => height - 1 - ((v - min) / span) * (height - 2);
  const d = points.map((v, i) => `${(i * step).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  const color = TONES[tone];
  const last = points[points.length - 1];
  return (
    <svg
      ref={ref}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className={className}
      style={{ overflow: 'visible', '--spark-step': `${step}px` } as CSSProperties}
      data-shown={shown || undefined}
      aria-hidden
    >
      <g key={n} className={reduced || n === 0 ? undefined : 'spark-shift'}>
        <polyline points={d} fill="none" stroke={color} strokeWidth={1} strokeLinejoin="round" opacity={0.85} pathLength={1} className="spark-draw" />
      </g>
      {dot && <circle cx={(points.length - 1) * step} cy={y(last)} r={1.6} fill={color} />}
    </svg>
  );
}
