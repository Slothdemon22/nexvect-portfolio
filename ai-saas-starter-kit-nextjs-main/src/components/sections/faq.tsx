'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useState } from 'react';
import { Plus } from '@/components/ui/icons';
import { Section } from '@/components/ui/section';
import { SectionHeader } from '@/components/ui/section-header';
import { TextLink } from '@/components/ui/text-link';
import { faqs } from '@/content/faqs';
import { cn } from '@/lib/utils';

export default function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  const reduced = useReducedMotion();

  return (
    <Section id="faq" name="Questions" tone="sheet">
      <SectionHeader
        title="What people ask before a pilot."
        lead="Something else on your mind? We will help scope the right solution."
        action={<TextLink href="/contact">Ask us directly</TextLink>}
      />

      <ul className="border-t border-ink/20">
        {faqs.map((item, i) => {
          const isOpen = open === i;
          return (
            <li key={item.q} className="border-b border-ink/20">
              <h3>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`faq-${i}`}
                  id={`faq-q-${i}`}
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="flex w-full items-center justify-between gap-6 py-6 text-left text-[1.1875rem] leading-snug font-medium"
                >
                  {item.q}
                  <Plus className={cn('shrink-0 transition-transform duration-300', isOpen && 'rotate-45')} />
                </button>
              </h3>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={`faq-${i}`}
                    role="region"
                    aria-labelledby={`faq-q-${i}`}
                    initial={reduced ? false : { height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={reduced ? undefined : { height: 0, opacity: 0 }}
                    transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                    className="overflow-hidden"
                  >
                    <p className="max-w-[70ch] pb-7 text-mute">{item.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
