'use client';

import { useEffect } from 'react';
import { buttonClass, ButtonLink } from '@/components/ui/button';
import { site } from '@/content/site';

export default function SiteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="grid-lines relative bg-hull text-white">
      <div className="shell pt-36 pb-24 lg:pt-48 lg:pb-32">
        <h1 className="display max-w-[16ch] text-d1">This page did not load.</h1>
        <p className="mt-6 max-w-[46ch] text-lead text-white/70">
          Something went wrong on our side. Try again, or write to{' '}
          <a href={`mailto:${site.email}`} className="underline underline-offset-4">
            {site.email}
          </a>{' '}
          if it keeps happening.
        </p>
        <div className="mt-9 flex flex-wrap gap-3">
          <button type="button" onClick={reset} className={buttonClass('signal')}>
            Try again
          </button>
          <ButtonLink href="/" variant="outline-light">
            Go to the home page
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
