'use client';

import { motion } from 'framer-motion';
import { useReducedMotionSafe } from '@/lib/use-reduced';

/** "Core platform" / "Modules": a short line draws in, then the words follow. */
export function Eyebrow({ children }: { children: React.ReactNode }) {
  const reduced = useReducedMotionSafe();
  return (
    <p className="flex items-center gap-2.5 text-sm font-medium text-signal">
      <motion.span
        aria-hidden
        className="h-px w-5 origin-left bg-signal"
        initial={reduced ? false : { scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, amount: 0.8 }}
        transition={{ duration: 0.45, ease: [0.65, 0, 0.35, 1] }}
      />
      <motion.span
        initial={reduced ? false : { opacity: 0, x: -4 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, amount: 0.8 }}
        transition={{ duration: 0.4, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.span>
    </p>
  );
}
