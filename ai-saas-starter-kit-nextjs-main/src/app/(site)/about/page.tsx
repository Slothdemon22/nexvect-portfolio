import type { Metadata } from 'next';
import Founders from '@/components/sections/founders';
import { ButtonLink } from '@/components/ui/button';
import { ColumnGrid } from '@/components/ui/column-grid';
import { Section } from '@/components/ui/section';
import { SectionHeader } from '@/components/ui/section-header';
import { principles, site, values } from '@/content/site';

export const metadata: Metadata = {
  title: 'About',
  description:
    'Nexvect builds practical AI for manufacturing. Our mission, what we stand for and the founders behind the company.',
  alternates: { canonical: `${site.url}/about` },
};

export default function AboutPage() {
  return (
    <>
      <section className="relative isolate overflow-hidden bg-hull text-white">
        <video
          className="absolute inset-y-0 right-0 -z-10 h-full w-full object-cover object-[70%_center] opacity-70 motion-reduce:hidden lg:w-[72%]"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster="/videos/iris-poster.jpg"
          aria-hidden
        >
          <source src="/videos/iris.mp4" type="video/mp4" />
        </video>
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-hull via-hull/85 to-hull/10" />
        <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-hull to-transparent" />

        <div className="shell pt-40 pb-24 lg:pt-56 lg:pb-40">
          <h1 className="display max-w-[14ch] text-d1">Clarity for teams on the floor.</h1>
          <p className="mt-8 max-w-[50ch] text-lead text-white/75">
            We build practical AI that connects vision, IoT signals and workflows, so teams can run operations with
            clarity, compliance and confidence.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <ButtonLink href="/contact">Book a demo</ButtonLink>
            <ButtonLink href="/platform" variant="outline-light">
              Explore the platform
            </ButtonLink>
          </div>
        </div>
      </section>

      <Section name="Mission">
        <SectionHeader title="Help industrial teams make faster decisions with signals they can trust." />
        <div className="grid gap-x-6 gap-y-6 text-lead text-mute lg:grid-cols-10">
          <p className="lg:col-span-5">
            Those signals come from tags, cameras, sensors and operational systems on the floor. Our job is to make
            sense of them without adding complexity to the people doing the work.
          </p>
          <p className="lg:col-span-5">
            We focus on outcomes that can be measured: fewer safety incidents, fewer process deviations and higher
            operational consistency across sites.
          </p>
        </div>
        <ColumnGrid items={principles} className="mt-20" />
      </Section>

      <Section name="What we stand for" tone="sheet">
        <dl className="border-t border-ink/20">
          {values.map((v) => (
            <div key={v.title} className="grid gap-x-6 gap-y-2 border-b border-ink/20 py-8 lg:grid-cols-10 lg:py-10">
              <dt className="display text-d3 lg:col-span-5">{v.title}</dt>
              <dd className="text-lead text-mute lg:col-span-5">{v.body}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section id="founders" name="Founders">
        <SectionHeader title="The people behind Nexvect." />
        <Founders />
      </Section>
    </>
  );
}
