'use client';

import { useRef, type CSSProperties } from 'react';
import { cn } from '@/lib/utils';
import { useShown } from './use-shown';

/**
 * A divider or border that draws itself in: left to right, or top to bottom
 * with `vertical`. Give it its colour and size with classes, e.g.
 * `h-px w-full bg-ink/20`, or position it over an edge.
 */
export function DrawLine({ vertical = false, delay = 0, self = false, className, style }: { vertical?: boolean; delay?: number; self?: boolean; className?: string; style?: CSSProperties }) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useShown(ref, { self, amount: 'some' });
  return (
    <span
      ref={ref}
      aria-hidden
      className={cn('draw-line', className)}
      style={{ '--d': `${delay}s`, ...style } as CSSProperties}
      data-vertical={vertical || undefined}
      data-shown={shown || undefined}
    />
  );
}
