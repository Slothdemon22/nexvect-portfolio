'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';
import type { ProductVisual as VisualId } from '@/content/platform';
import type { ScenarioId } from '@/content/scenarios';
import { cn } from '@/lib/utils';
import ProductVisual from './product-visuals';

/**
 * The hero's stage: the live feed, flat, with two cards beside it (the product
 * view for the scenario and the alert as it arrives). No tilt, glow or rings.
 */
/** The product visual that floats in front of the stage for each scenario. */
const cardFor: Record<ScenarioId, VisualId> = {
  climate: 'climate',
  tags: 'livemap',
  ppe: 'heatmap',
  flow: 'heatmap',
  sop: 'sop',
  zones: 'perimeter',
};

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
  const card = cardFor[scenarioId];
  const alert = toast.tone === 'alert';
  const reduced = useReducedMotion();

  return (
    <div className="relative">
      <div className="rounded-lg shadow-[0_1px_2px_rgba(15,23,42,0.05),0_24px_60px_-28px_rgba(15,23,42,0.3)]">{children}</div>

      {/* The product view that goes with the scenario on screen */}
      <div aria-hidden className="absolute -top-[11%] -right-[5%] hidden w-[36%] xl:block">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={card}
            initial={reduced ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-lg shadow-[0_18px_40px_-18px_rgba(15,23,42,0.35)]"
          >
            <ProductVisual id={card} />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* The alert for the scenario on screen, as the supervisor receives it */}
      <div className="absolute bottom-[5%] -left-[5%] hidden w-[15.5rem] sm:block">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`${scenarioId}-${toast.tone}`}
            initial={reduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className={cn(
              'flex items-start gap-3 rounded-lg border bg-white p-3.5 text-ink shadow-[0_18px_40px_-18px_rgba(15,23,42,0.35)]',
              alert ? 'border-alert/30' : 'border-steel'
            )}
          >
            <span aria-hidden className={cn('mt-1.5 size-2 shrink-0 rounded-full', alert ? 'bg-alert' : 'bg-ok')} />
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
