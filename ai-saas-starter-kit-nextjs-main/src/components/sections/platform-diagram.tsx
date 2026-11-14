'use client';

import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import Link from 'next/link';
import { useRef } from 'react';
import { Section } from '@/components/ui/section';
import { SectionHeader } from '@/components/ui/section-header';
import { architecture } from '@/content/site';

/**
 * The platform from the floor up: sensors, gateways, platform, modules. The line
 * fills as the section scrolls past, following the data.
 */
export default function PlatformDiagram({ id = 'how-it-works' }: { id?: string }) {
  const ref = useRef<HTMLOListElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.8', 'end 0.55'] });
  const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 24 });

  return (
    <Section id={id} name="How it works">
      <SectionHeader
        title="From a sensor on the wall to an alert in your hand."
        lead="Four layers. The first three are the core platform; the fourth adds tracking and camera AI where you need them."
      />

      <ol ref={ref} className="relative grid gap-y-12 lg:grid-cols-4 lg:gap-x-8">
        {/* Track: vertical on small screens, horizontal on large */}
        <div aria-hidden className="absolute top-0 bottom-0 left-[0.6875rem] w-px bg-steel lg:top-[0.6875rem] lg:right-0 lg:bottom-auto lg:left-0 lg:h-px lg:w-auto" />
        <motion.div
          aria-hidden
          style={reduced ? undefined : { scaleY: progress }}
          className="absolute top-0 bottom-0 left-[0.6875rem] w-px origin-top bg-signal-deep lg:hidden"
        />
        <motion.div
          aria-hidden
          style={reduced ? undefined : { scaleX: progress }}
          className="absolute top-[0.6875rem] right-0 left-0 hidden h-px origin-left bg-signal-deep lg:block"
        />

        {architecture.map((layer, i) => (
          <li key={layer.title} className="relative pl-12 lg:pt-14 lg:pl-0">
            <span
              aria-hidden
              className="absolute top-0 left-0 flex size-[1.4375rem] items-center justify-center border border-ink bg-paper text-[0.75rem] font-semibold tabular-nums"
            >
              {i + 1}
            </span>
            <h3 className="title">{layer.title}</h3>
            <p className="mt-3 text-mute">{layer.body}</p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {layer.parts.map((part) => (
                <li key={part.label}>
                  {part.href ? (
                    <Link
                      href={part.href}
                      className="block border border-ink/30 bg-sheet px-3 py-1.5 text-sm font-medium transition-colors hover:border-ink"
                    >
                      {part.label}
                    </Link>
                  ) : (
                    <span className="block border border-ink/20 px-3 py-1.5 text-sm">{part.label}</span>
                  )}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </Section>
  );
}
