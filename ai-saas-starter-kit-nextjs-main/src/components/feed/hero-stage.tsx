'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';
import type { ScenarioId } from '@/content/scenarios';
import { cn } from '@/lib/utils';

/**
 * The hero's stage: the live feed, flat, with the scenario's alert arriving at
 * its top corner, where it covers only the frame's title bar. Motion is a soft
 * spring; nothing tilts, glows or bobs.
 */

export type StageToast = { title: string; detail: string; tone: 'ok' | 'alert' };

export default function HeroStage({
  scenarioId,
  toast,
  children,
}: {
  scenarioId: ScenarioId;
  toast: StageToast;
  children: ReactNode;
}) {
  const alert = toast.tone === 'alert';
  const reduced = useReducedMotion();

  return (
    <div className="relative">
      <div className="rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.05),0_24px_60px_-28px_rgba(15,23,42,0.3)]">{children}</div>

      {/* The alert as the supervisor receives it, sliding in at the frame's corner, clear of the scene */}
      <div className="pointer-events-none absolute -top-9 -right-4 hidden w-[16rem] sm:block">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={`${scenarioId}-${toast.tone}`}
            initial={reduced ? false : { opacity: 0, y: -10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? undefined : { opacity: 0, y: 6, scale: 0.98, transition: { duration: 0.25 } }}
            transition={{ type: 'spring', stiffness: 220, damping: 26, mass: 0.9 }}
            className={cn(
              'flex items-start gap-3 rounded-xl border bg-sheet p-3.5 text-ink shadow-[0_18px_40px_-18px_rgba(15,23,42,0.35)]',
              alert ? 'border-alert/30' : 'border-steel'
            )}
          >
            <span aria-hidden className={cn('mt-1.5 size-2 shrink-0 rounded-full transition-colors duration-500', alert ? 'bg-alert' : 'bg-ok')} />
            <span>
              <span className="block text-[0.9375rem] leading-snug font-semibold">{toast.title}</span>
              <span className="mt-0.5 block text-sm text-mute">{toast.detail}</span>
            </span>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
