import type { Metadata } from 'next';
import Footer from '@/components/layout/footer';
import Header from '@/components/layout/header';
import { ButtonLink } from '@/components/ui/button';

export const metadata: Metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main" className="grid-lines relative flex-1 bg-hull text-white">
        <div className="shell grid items-center gap-x-6 gap-y-12 pt-36 pb-24 lg:grid-cols-12 lg:pt-48 lg:pb-32">
          <div className="lg:col-span-5">
            <h1 className="display text-d1">Nothing in frame.</h1>
            <p className="mt-6 max-w-[40ch] text-lead text-white/70">
              This page does not exist, or it has moved. The address may be mistyped.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <ButtonLink href="/">Go to the home page</ButtonLink>
              <ButtonLink href="/contact" variant="outline-light">
                Contact us
              </ButtonLink>
            </div>
          </div>

          <div className="relative aspect-[5/3] overflow-hidden rounded-[4px] border border-white/15 bg-[#0a1530] lg:col-span-7">
            <div className="osd absolute inset-x-0 top-0 flex justify-between px-3.5 pt-3.5 text-white/70">
              <span>CAM 404</span>
              <span>NO SIGNAL</span>
            </div>
            <svg viewBox="0 0 800 480" className="size-full" aria-hidden>
              <path d="M0 300H800" stroke="rgba(255,255,255,0.16)" />
              <rect x="320" y="150" width="160" height="180" fill="none" stroke="rgba(255,255,255,0.35)" strokeDasharray="6 8" />
              <path d="M320 164V150h14M466 150h14v14M480 316v14h-14M334 330h-14v-14" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="3" />
            </svg>
            <p className="osd absolute bottom-[26%] left-1/2 -translate-x-1/2 border border-white/40 px-2.5 py-2 text-white/80">
              no object detected
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
