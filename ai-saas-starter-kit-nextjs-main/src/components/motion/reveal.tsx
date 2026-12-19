'use client';

import { useInView } from 'framer-motion';
import { Children, useEffect, useRef, useState, type CSSProperties, type ElementType, type ReactNode } from 'react';
import { dur, stagger as staggerTokens } from '@/lib/motion';
import { ScopeContext, useShown } from './use-shown';

type Common = {
  as?: ElementType;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
  id?: string;
};

/**
 * One trigger for a whole block (a section): everything inside that uses
 * Reveal, LineReveal, Eyebrow or DrawLine reveals off this one check, with
 * its own delay, so the order is the same everywhere. Fires once, when the
 * block's top is about a quarter of the way up the screen.
 */
export function RevealScope({ as: Tag = 'div', className, style, children, id }: Common) {
  const ref = useRef<HTMLElement>(null);
  const shown = useInView(ref, { once: true, margin: '0px 0px -22% 0px' });
  return (
    <Tag ref={ref} id={id} className={className} style={style}>
      <ScopeContext.Provider value={shown}>{children}</ScopeContext.Provider>
    </Tag>
  );
}

/**
 * Fades and rises its content once, when about 25% is in view (or when its
 * scope fires). With `stagger`, the element itself stays put and its direct
 * children reveal one after another instead: left to right, then down.
 * Reduced motion: shown at once (in the CSS).
 */
export function Reveal({
  as: Tag = 'div',
  delay = 0,
  stagger,
  distance = 'text',
  self = false,
  className,
  style,
  children,
  id,
  ...rest
}: Common & {
  /** Seconds. */
  delay?: number;
  stagger?: keyof typeof staggerTokens;
  distance?: 'text' | 'card';
  /** Ignore the surrounding scope and watch this element itself. */
  self?: boolean;
} & Record<`data-${string}` | `aria-${string}`, unknown>) {
  const ref = useRef<HTMLElement>(null);
  const shown = useShown(ref, { self });
  // Once the reveal has finished, the reveal styles come off entirely, so the
  // element's own transitions and hover transforms work as if Reveal weren't there.
  const [done, setDone] = useState(false);
  const count = stagger ? Children.count(children) : 1;
  useEffect(() => {
    if (!shown) return;
    const total = delay + (stagger ? staggerTokens[stagger] * Math.min(count, 12) : 0) + dur.reveal + 0.1;
    const t = window.setTimeout(() => setDone(true), total * 1000);
    return () => window.clearTimeout(t);
  }, [shown, delay, stagger, count]);
  const vars = { '--d': `${delay}s`, ...(stagger ? { '--gap': `${staggerTokens[stagger]}s` } : null), ...style } as CSSProperties;
  return (
    <Tag
      ref={ref}
      id={id}
      className={className}
      style={vars}
      data-reveal={stagger || done ? undefined : distance}
      data-stagger={stagger && !done ? distance : undefined}
      data-shown={shown || undefined}
      {...rest}
    >
      {children}
    </Tag>
  );
}
