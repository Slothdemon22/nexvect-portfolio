'use client';

import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { cn } from '@/lib/utils';

type Theme = 'light' | 'dark';

const SWEEP_MS = 900;
// A triangle anchored at the top-right corner. Its long edge is a diagonal that
// glides across the page until it has passed the bottom-left corner.
const FROM = 'polygon(100% 0%, 100% 0%, 100% 0%)';
const TO = 'polygon(-100% 0%, 100% 0%, 100% 200%)';

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem('theme', theme);
  } catch {
    // Private mode: the choice just lasts for this visit.
  }
}

/**
 * Light/dark switch for the header's top-right corner. Where the browser has
 * view transitions, the new theme sweeps in diagonally from the top-right to
 * the bottom-left; elsewhere the colours crossfade; with reduced motion it
 * switches at once.
 */
export default function ThemeToggle({ className }: { className?: string }) {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
  }, []);

  const toggle = () => {
    const next: Theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const swap = () => {
      flushSync(() => setTheme(next));
      applyTheme(next);
    };

    if (reduced) {
      swap();
      return;
    }

    if (!document.startViewTransition) {
      const root = document.documentElement;
      root.classList.add('theme-fade');
      swap();
      window.setTimeout(() => root.classList.remove('theme-fade'), 500);
      return;
    }

    const transition = document.startViewTransition(swap);
    transition.ready
      .then(() => {
        document.documentElement.animate(
          { clipPath: [FROM, TO] },
          {
            duration: SWEEP_MS,
            easing: 'cubic-bezier(0.65, 0, 0.35, 1)',
            pseudoElement: '::view-transition-new(root)',
          }
        );
      })
      .catch(() => {});
  };

  const dark = theme === 'dark';
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={dark ? 'Light theme' : 'Dark theme'}
      className={cn(
        'relative flex size-10 items-center justify-center rounded-full border border-steel text-ink transition-colors duration-300 hover:bg-signal-soft',
        className
      )}
    >
      {/* Sun and moon share one spot and turn into each other */}
      <svg viewBox="0 0 24 24" className="size-[1.125rem]" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden>
        <g className={cn('origin-center [transform-box:fill-box] transition-[opacity,transform] duration-500 ease-out', dark ? 'scale-50 rotate-90 opacity-0' : 'opacity-100')}>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4" />
        </g>
        <path
          d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7Z"
          className={cn('origin-center [transform-box:fill-box] transition-[opacity,transform] duration-500 ease-out', dark ? 'opacity-100' : 'scale-50 -rotate-90 opacity-0')}
        />
      </svg>
    </button>
  );
}
