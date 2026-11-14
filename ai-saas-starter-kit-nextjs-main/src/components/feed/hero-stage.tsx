'use client';

import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import { useEffect, useState, type ReactNode } from 'react';
import type { ProductVisual as VisualId } from '@/content/platform';
import type { ScenarioId } from '@/content/scenarios';
import { cn } from '@/lib/utils';
import ProductVisual from './product-visuals';

/**
 * The hero's stage. The feed sits tilted in 3D with two cards floating in
 * front of it (a live map and the current alert), over a soft glow and
 * gateway rings. The layers shift against each other as the pointer moves.
 * On touch screens, small screens and with reduced motion it lies flat.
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
  const [depth, setDepth] = useState(false);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 50, damping: 16 });
  const sy = useSpring(my, { stiffness: 50, damping: 16 });

  const rotateY = useTransform(sx, [-1, 1], [-13, -5]);
  const rotateX = useTransform(sy, [-1, 1], [7, 1]);
  const nearX = useTransform(sx, [-1, 1], [-16, 16]);
  const nearY = useTransform(sy, [-1, 1], [-12, 12]);
  const farX = useTransform(sx, [-1, 1], [14, -14]);
  const farY = useTransform(sy, [-1, 1], [10, -10]);

  useEffect(() => {
    if (reduced) return;
    const mq = window.matchMedia('(min-width: 1024px) and (pointer: fine)');
    const apply = () => setDepth(mq.matches);
    apply();
    mq.addEventListener('change', apply);

    const onMove = (e: PointerEvent) => {
      mx.set((e.clientX / window.innerWidth - 0.5) * 2);
      my.set((e.clientY / window.innerHeight - 0.5) * 2);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      mq.removeEventListener('change', apply);
      window.removeEventListener('pointermove', onMove);
    };
  }, [reduced, mx, my]);

  return (
    <div className="relative lg:[perspective:1600px]">
      {/* Ambient light and gateway rings behind the stage */}
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-x-[18%] -inset-y-[22%] bg-[radial-gradient(closest-side,rgba(25,182,217,0.30),rgba(25,182,217,0.08)_55%,transparent)]"
      />
      <motion.svg
        aria-hidden
        viewBox="0 0 600 600"
        style={depth ? { x: farX, y: farY } : undefined}
        className="pointer-events-none absolute top-1/2 left-[62%] w-[125%] max-w-none -translate-x-1/2 -translate-y-1/2"
      >
        {[90, 150, 210, 270, 298].map((r, i) => (
          <circle key={r} cx={300} cy={300} r={r} fill="none" stroke="#19b6d9" strokeOpacity={0.22 - i * 0.04} />
        ))}
        <circle cx={300} cy={300} r={120} fill="none" stroke="#19b6d9" strokeOpacity={0.5} className="pulse-ring" />
      </motion.svg>

      <motion.div
        style={depth ? { rotateX, rotateY, transformStyle: 'preserve-3d' } : undefined}
        className="relative"
      >
        <div className="shadow-[0_60px_120px_-50px_rgba(25,182,217,0.65),0_30px_60px_-30px_rgba(0,0,0,0.8)] ring-1 ring-signal/25">
          {children}
        </div>

        {/* Floating card: the product view that goes with the scenario on screen */}
        <motion.div
          aria-hidden
          style={depth ? { x: nearX, y: nearY, z: 80 } : undefined}
          className="absolute -top-[13%] -right-[9%] hidden w-[36%] xl:block"
        >
          <div className="float-slow">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={card}
                initial={reduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="shadow-[0_30px_60px_-20px_rgba(0,0,0,0.85)] ring-1 ring-white/15"
              >
                <ProductVisual id={card} />
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Floating card: the alert for the scenario on screen */}
        <motion.div
          style={depth ? { x: nearX, y: nearY, z: 120 } : undefined}
          className="absolute bottom-[14%] -left-[2%] hidden w-[15.5rem] sm:block"
        >
          <div className="float-slower">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`${scenarioId}-${toast.tone}`}
                initial={reduced ? false : { opacity: 0, y: 12, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reduced ? undefined : { opacity: 0, y: -8, scale: 0.98 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className={cn(
                  'flex items-start gap-3 border bg-hull/95 p-3.5 shadow-[0_24px_48px_-16px_rgba(0,0,0,0.9)] backdrop-blur',
                  alert ? 'border-alert/50' : 'border-signal/40'
                )}
              >
                <span aria-hidden className="relative mt-1 flex size-2.5 shrink-0">
                  {alert && <span className="absolute inset-0 animate-ping rounded-full bg-alert opacity-70 motion-reduce:hidden" />}
                  <span className={cn('relative size-2.5 rounded-full', alert ? 'bg-alert' : 'bg-signal')} />
                </span>
                <span>
                  <span className="block text-[0.9375rem] leading-snug font-semibold">{toast.title}</span>
                  <span className="mt-0.5 block text-sm text-white/60">{toast.detail}</span>
                </span>
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
