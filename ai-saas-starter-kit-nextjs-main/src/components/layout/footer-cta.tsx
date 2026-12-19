'use client';

import { usePathname } from 'next/navigation';
import { LineReveal } from '@/components/motion/line-reveal';
import { RevealScope, Reveal } from '@/components/motion/reveal';
import { ButtonLink } from '@/components/ui/button';
import { sectionTiming as T } from '@/lib/motion';
import { site } from '@/content/site';

/** Closing call to action above the footer. Hidden on the contact page, where it would repeat the page. */
export default function FooterCta() {
  const pathname = usePathname();
  if (pathname === '/contact') return null;

  return (
    <div className="border-b border-white/15 py-20 lg:py-28">
      <RevealScope className="shell grid items-end gap-10 lg:grid-cols-12 lg:gap-x-6">
        <div className="lg:col-span-8">
          <LineReveal as="h2" delay={T.heading} className="display text-d2">
            Ready to pilot in your facility?
          </LineReveal>
          <Reveal as="p" delay={T.lead} className="mt-6 max-w-[54ch] text-lead text-white/70">
            Tell us what you want to monitor and what data you already have. We will propose a scoped pilot with clear
            success metrics.
          </Reveal>
        </div>
        <Reveal delay={T.action} stagger="tight" className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
          <ButtonLink href="/contact" variant="light">Book a demo</ButtonLink>
          <a
            href={`mailto:${site.email}`}
            className="btn btn-sweep inline-flex h-12 items-center rounded-md border border-white/30 px-6 text-[0.9375rem] font-medium hover:border-white [--sweep:rgb(255_255_255/0.08)]"
          >
            {site.email}
          </a>
        </Reveal>
      </RevealScope>
    </div>
  );
}
