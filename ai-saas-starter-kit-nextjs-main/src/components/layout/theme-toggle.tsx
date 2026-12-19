'use client';

/* The light/dark switch in the header's top-right corner.

   On click the new theme is revealed by a circle growing from the button to
   the farthest corner of the screen (View Transitions: the old page holds
   still, only the new one is clipped, no crossfade), 700 ms, expo-out, the
   same in both directions. A thin brand-blue ring rides the circle's edge for
   its last fifth. The icon morphs between sun and moon (the rays retract one
   by one and a bite slides in to make the crescent). Browsers without view
   transitions get a 200 ms crossfade; reduced motion swaps at once with a
   150 ms icon fade. The page is told about every switch (lib/theme.ts), so
   the hero's lamps and the readings strip can time themselves to the circle. */

import { motion } from 'framer-motion';
import { useEffect, useId, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { spring } from '@/lib/motion';
import { announceTheme, applyTheme, currentTheme, type Theme } from '@/lib/theme';
import { useReducedMotionSafe } from '@/lib/use-reduced';
import { cn } from '@/lib/utils';

const REVEAL_MS = 700;
const EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';
const RAYS = Array.from({ length: 8 }, (_, i) => {
  const a = (i * Math.PI) / 4;
  return { x1: 12 + Math.cos(a) * 7, y1: 12 + Math.sin(a) * 7, x2: 12 + Math.cos(a) * 9.6, y2: 12 + Math.sin(a) * 9.6 };
});

export default function ThemeToggle({ className }: { className?: string }) {
  const [theme, setTheme] = useState<Theme>('light');
  const [busy, setBusy] = useState(false);
  const reduced = useReducedMotionSafe();
  const ref = useRef<HTMLButtonElement>(null);
  const maskId = `moon-${useId().replace(/:/g, '')}`;

  useEffect(() => {
    setTheme(currentTheme());
    // Another tab switched: follow it, quietly.
    const onStorage = (e: StorageEvent) => {
      if (e.key !== 'theme' || (e.newValue !== 'light' && e.newValue !== 'dark')) return;
      applyTheme(e.newValue, false);
      setTheme(e.newValue);
      announceTheme({ theme: e.newValue, at: performance.now(), animated: false });
    };
    // The other toggle on the page (desktop and phone headers each have one) keeps this one in step.
    const mo = new MutationObserver(() => setTheme(currentTheme()));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('storage', onStorage);
      mo.disconnect();
    };
  }, []);

  const toggle = () => {
    if (busy) return;
    const next: Theme = currentTheme() === 'dark' ? 'light' : 'dark';
    const swap = () => {
      flushSync(() => setTheme(next));
      applyTheme(next);
    };

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      swap();
      announceTheme({ theme: next, at: performance.now(), animated: false });
      return;
    }

    const r = ref.current!.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    const root = document.documentElement;

    if (!document.startViewTransition) {
      root.classList.add('theme-fade');
      swap();
      announceTheme({ theme: next, origin: { x, y }, radius, duration: 200, at: performance.now(), animated: true });
      window.setTimeout(() => root.classList.remove('theme-fade'), 220);
      return;
    }

    setBusy(true);
    // The ring: drawn as its own layer above the new page, so it can sit on the circle's edge.
    const ring = document.createElement('div');
    ring.className = 'theme-ring';
    ring.setAttribute('aria-hidden', 'true');
    Object.assign(ring.style, { left: `${x - radius}px`, top: `${y - radius}px`, width: `${radius * 2}px`, height: `${radius * 2}px` });

    const transition = document.startViewTransition(() => {
      document.body.appendChild(ring);
      swap();
      announceTheme({ theme: next, origin: { x, y }, radius, duration: REVEAL_MS, at: performance.now(), animated: true });
    });
    transition.ready
      .then(() => {
        root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] }, { duration: REVEAL_MS, easing: EASE, pseudoElement: '::view-transition-new(root)' });
        root.animate({ transform: ['scale(0)', 'scale(1)'] }, { duration: REVEAL_MS, easing: EASE, pseudoElement: '::view-transition-new(theme-ring)' });
        root.animate({ opacity: [0, 0, 1] , offset: [0, 0.8, 1] }, { duration: REVEAL_MS, easing: 'linear', pseudoElement: '::view-transition-new(theme-ring)' });
      })
      .catch(() => {});
    transition.finished.finally(() => {
      ring.remove();
      setBusy(false);
    });
  };

  const dark = theme === 'dark';
  return (
    <motion.button
      ref={ref}
      type="button"
      onClick={toggle}
      aria-pressed={dark}
      aria-disabled={busy || undefined}
      aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={dark ? 'Light theme' : 'Dark theme'}
      whileTap={reduced ? undefined : { scale: 0.92 }}
      transition={spring.ui}
      className={cn(
        'theme-toggle relative flex size-10 items-center justify-center rounded-full border border-steel text-ink transition-colors duration-[var(--dur-fast)] hover:bg-signal-soft',
        className
      )}
      data-dark={dark || undefined}
    >
      {/* Sun and moon share one disc: rays retract, the disc grows, a bite slides in. */}
      <svg key={reduced ? theme : 'icon'} viewBox="0 0 24 24" className={cn('size-[1.125rem] overflow-visible', reduced && 'icon-fade')} aria-hidden>
        <mask id={maskId}>
          <rect x="-4" y="-4" width="32" height="32" fill="white" />
          <circle className="tt-bite" cx="17.5" cy="6.5" r="6.5" fill="black" />
        </mask>
        <circle className="tt-disc" cx="12" cy="12" r="8" fill="currentColor" mask={`url(#${maskId})`} />
        <g stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
          {RAYS.map((r, i) => (
            <line key={i} className="tt-ray" {...r} pathLength={1} style={{ '--i': i } as React.CSSProperties} />
          ))}
        </g>
      </svg>
    </motion.button>
  );
}
