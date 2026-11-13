import Link from 'next/link';
import type { ReactNode } from 'react';
import { breadcrumbLd, JsonLd } from '@/lib/structured-data';
import { SignalField } from './signal-field';

type Crumb = { href?: string; label: string };

/** Dark opening band used by every inner page, so the header always sits on Hull. */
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
    <section className="grid-lines relative isolate overflow-hidden bg-hull text-white">
      {crumbs && <JsonLd data={breadcrumbLd(crumbs)} />}
      <div className="shell pt-36 pb-16 lg:pt-48 lg:pb-24">
        <SignalField className="absolute top-1/2 right-[-9rem] -z-10 hidden h-[44rem] w-[44rem] -translate-y-[42%] opacity-70 lg:block" />
        {crumbs && (
          <nav aria-label="Breadcrumb" className="mb-8 text-sm text-white/60">
            <ol className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              {crumbs.map((c, i) => (
                <li key={c.label} className="flex items-center gap-2.5">
                  {i > 0 && <span aria-hidden className="text-white/30">/</span>}
                  {c.href ? (
                    <Link href={c.href} className="underline-offset-4 hover:text-white hover:underline">
                      {c.label}
                    </Link>
                  ) : (
                    <span aria-current="page" className="text-white/85">{c.label}</span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        )}
        <h1 className="display max-w-[24ch] text-d1">{title}</h1>
        {lead && <p className="mt-8 max-w-[58ch] text-lead text-white/70">{lead}</p>}
        {children && <div className="mt-10">{children}</div>}
      </div>
    </section>
  );
}
