import type { ReactNode } from 'react';
import { PageIntro } from './page-intro';

/** Shared layout for the privacy policy and terms. */
export function LegalPage({
  title,
  lead,
  updated,
  children,
}: {
  title: string;
  lead: string;
  updated: string;
  children: ReactNode;
}) {
  return (
    <>
      <PageIntro title={title} lead={lead} />
      <section className="bg-paper py-20 lg:py-28">
        <div className="shell">
          <div className="prose prose-lg max-w-[68ch] prose-headings:font-semibold prose-headings:text-ink prose-headings:[font-stretch:112%] prose-p:text-mute prose-a:text-ink prose-a:decoration-ink/40 prose-a:underline-offset-4 prose-li:text-mute prose-strong:text-ink">
            <p className="text-sm">Last updated: {updated}</p>
            {children}
          </div>
        </div>
      </section>
    </>
  );
}
