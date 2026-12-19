'use client';

import { usePathname } from 'next/navigation';
import { ButtonLink } from '@/components/ui/button';
import { site } from '@/content/site';

/** Closing call to action above the footer. Hidden on the contact page, where it would repeat the page. */
export default function FooterCta() {
  const pathname = usePathname();
  if (pathname === '/contact') return null;

  return (
    <div className="border-b border-white/15 py-20 lg:py-28">
      <div className="shell grid items-end gap-10 lg:grid-cols-12 lg:gap-x-6">
        <div className="lg:col-span-8">
          <h2 className="display text-d2">Ready to pilot in your facility?</h2>
          <p className="mt-6 max-w-[54ch] text-lead text-white/70">
            Tell us what you want to monitor and what data you already have. We will propose a scoped pilot with clear
            success metrics.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
          <ButtonLink href="/contact" variant="light">Book a demo</ButtonLink>
          <a
            href={`mailto:${site.email}`}
            className="inline-flex h-12 items-center rounded-[4px] border border-white/30 px-6 text-[0.9375rem] font-medium transition-colors hover:border-white hover:bg-white/5"
          >
            {site.email}
          </a>
        </div>
      </div>
    </div>
  );
}
