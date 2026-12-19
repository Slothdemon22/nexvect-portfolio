import Link from 'next/link';
import type { ReactNode } from 'react';
import { LineReveal } from '@/components/motion/line-reveal';
import { Reveal } from '@/components/motion/reveal';
import { loadTiming as L } from '@/lib/motion';
import { breadcrumbLd, JsonLd } from '@/lib/structured-data';

type Crumb = { href?: string; label: string };

/**
 * Light opening band used by every inner page, under the white header.
 * Plays the page-load order: breadcrumb, headline lines, lead, then anything below.
 */
export function PageIntro({
  crumbs,
  title,
  lead,
  children,
}: {
  crumbs?: Crumb[];
  title: ReactNode;
  lead?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className="relative border-b border-steel bg-sheet text-ink">
      {crumbs && <JsonLd data={breadcrumbLd(crumbs)} />}
      <div className="shell pt-36 pb-16 lg:pt-48 lg:pb-24">
        {crumbs && (
          <Reveal as="nav" self delay={L.eyebrow} aria-label="Breadcrumb" className="mb-8 text-sm text-mute">
            <ol className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              {crumbs.map((c, i) => (
                <li key={c.label} className="flex items-center gap-2.5">
                  {i > 0 && <span aria-hidden className="text-ink/30">/</span>}
                  {c.href ? (
                    <Link href={c.href} className="underline-offset-4 hover:text-ink hover:underline">
                      {c.label}
                    </Link>
                  ) : (
                    <span aria-current="page" className="text-ink">{c.label}</span>
                  )}
                </li>
              ))}
            </ol>
          </Reveal>
        )}
        <LineReveal as="h1" self delay={L.heading} className="display max-w-[24ch] text-d1">
          {title}
        </LineReveal>
        {lead && (
          <Reveal as="p" self delay={L.lead} className="mt-8 max-w-[58ch] text-lead text-mute">
            {lead}
          </Reveal>
        )}
        {children && (
          <Reveal self delay={L.actions} className="mt-10">
            {children}
          </Reveal>
        )}
      </div>
    </section>
  );
}
