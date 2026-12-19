'use client';

import { useState } from 'react';
import { useReducedMotionSafe } from '@/lib/use-reduced';
import { cn } from '@/lib/utils';

/** One character that rolls up when it changes. Only digits roll; signs, points and units just swap. */
function RollChar({ ch, still }: { ch: string; still: boolean }) {
  const [state, setState] = useState({ cur: ch, prev: ch, n: 0 });
  if (state.cur !== ch) setState({ cur: ch, prev: state.cur, n: state.n + 1 });
  if (still || state.n === 0 || !/\d/.test(state.cur + state.prev)) return <span>{ch}</span>;
  return (
    <span className="relative inline-block overflow-hidden align-bottom leading-[inherit]">
      <span key={`i${state.n}`} className="roll-in inline-block">
        {state.cur}
      </span>
      <span key={`o${state.n}`} aria-hidden className="roll-out absolute inset-0">
        {state.prev}
      </span>
    </span>
  );
}

/**
 * Odometer digits: when the value changes, only the digits that changed roll.
 * Tabular figures, so nothing shifts sideways. Handles decimals, a minus sign
 * and a unit (°C, dBm). Characters are matched from the right, so the unit and
 * the decimal point stay in place as the number grows. Reduced motion: plain swaps.
 */
export function RollingNumber({
  value,
  decimals = 1,
  unit = '',
  /** Pad to this many characters (number and unit), so a row of readings lines up. */
  width = 0,
  className,
}: {
  value: number;
  decimals?: number;
  unit?: string;
  width?: number;
  className?: string;
}) {
  const reduced = useReducedMotionSafe();
  const text = `${value.toFixed(decimals)}${unit}`.padStart(width, ' ');
  const chars = text.split('');
  return (
    <span className={cn('tabular-nums whitespace-pre', className)}>
      {chars.map((c, i) => (
        <RollChar key={chars.length - i} ch={c} still={reduced} />
      ))}
    </span>
  );
}
