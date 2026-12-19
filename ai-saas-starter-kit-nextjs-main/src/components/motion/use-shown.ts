'use client';

import { useInView } from 'framer-motion';
import { createContext, useContext, useEffect, useState, type RefObject } from 'react';
import { inView as inViewToken } from '@/lib/motion';
import { useReducedMotionSafe } from '@/lib/use-reduced';

/** A section's shared trigger: everything in its header reveals off one view check, so the order is always the same. */
export const ScopeContext = createContext<boolean | null>(null);

/**
 * Whether an element should show its revealed state. Inside a RevealScope it
 * follows the scope (unless `self`), otherwise it watches itself: about a
 * quarter in view, once (framer-motion's IntersectionObserver).
 */
export function useShown(ref: RefObject<Element | null>, { self = false, amount = inViewToken.amount as number | 'some' | 'all' } = {}) {
  const scope = useContext(ScopeContext);
  const own = useInView(ref, { once: true, amount });
  return scope !== null && !self ? scope : own;
}

/** Whether the tab is visible. */
export function usePageVisible() {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const on = () => setVisible(!document.hidden);
    on();
    document.addEventListener('visibilitychange', on);
    return () => document.removeEventListener('visibilitychange', on);
  }, []);
  return visible;
}

/**
 * Whether a looping animation should run: on screen (with a little margin),
 * tab visible, and motion allowed. Every loop on the site checks this.
 */
export function useLoopActive(ref: RefObject<Element | null>) {
  const onScreen = useInView(ref, { margin: '120px' });
  const visible = usePageVisible();
  const reduced = useReducedMotionSafe();
  return onScreen && visible && !reduced;
}
