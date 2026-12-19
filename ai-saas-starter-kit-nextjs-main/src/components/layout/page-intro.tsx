import Link from 'next/link';
import type { ReactNode } from 'react';
import { breadcrumbLd, JsonLd } from '@/lib/structured-data';

type Crumb = { href?: string; label: string };

/** Light opening band used by every inner page, under the white header. */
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
          <nav aria-label="Breadcrumb" className="mb-8 text-sm text-mute">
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
          </nav>
        )}
        <h1 className="display max-w-[24ch] text-d1">{title}</h1>
        {lead && <p className="mt-8 max-w-[58ch] text-lead text-mute">{lead}</p>}
        {children && <div className="mt-10">{children}</div>}
      </div>
    </section>
  );
}
