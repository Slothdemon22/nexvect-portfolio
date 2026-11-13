import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ProductVisual from '@/components/feed/product-visuals';
import ScenarioFeed from '@/components/feed/scenario-feed';
import { PageIntro } from '@/components/layout/page-intro';
import ServiceRows from '@/components/sections/service-rows';
import { ButtonLink } from '@/components/ui/button';
import { ColumnGrid } from '@/components/ui/column-grid';
import { BulletList, Callout, CheckList } from '@/components/ui/lists';
import { SpecTable } from '@/components/ui/proof';
import { Section } from '@/components/ui/section';
import { SectionHeader } from '@/components/ui/section-header';
import { SubNav, type SubNavItem } from '@/components/ui/sub-nav';
import { TextLink } from '@/components/ui/text-link';
import { getPlatformItem, platform } from '@/content/platform';
import { site } from '@/content/site';
import { JsonLd, offeringLd } from '@/lib/structured-data';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => platform.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = getPlatformItem((await params).slug);
  if (!item) return {};
  return {
    title: item.name,
    description: item.summary,
    alternates: { canonical: `${site.url}/platform/${item.slug}` },
  };
}

export default async function PlatformItemPage({ params }: Props) {
  const item = getPlatformItem((await params).slug);
  if (!item) notFound();

  const isCore = item.tier === 'core';
  const others = platform.filter((p) => p.slug !== item.slug);
  const doesLabel = item.detectsLabel ?? 'What it detects';
  const hasSpecs = Boolean(item.specs?.length);

  const sections: SubNavItem[] = [
    { id: 'does', label: doesLabel },
    ...(item.kinds ? [{ id: 'parts', label: item.kinds.name }] : []),
    { id: 'outputs', label: 'What you get' },
    { id: 'needs', label: 'What it needs' },
    ...(hasSpecs ? [{ id: 'specs', label: 'Specifications' }] : []),
    { id: 'related', label: 'Related' },
  ];

  return (
    <>
      <JsonLd data={offeringLd('Product', { name: item.name, description: item.summary, path: `/platform/${item.slug}` })} />

      <PageIntro
        crumbs={[{ href: '/platform', label: 'Platform' }, { label: item.name }]}
        title={item.name}
        lead={item.summary}
      >
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <ButtonLink href={`/contact?interest=${item.interest}`}>Book a demo</ButtonLink>
          <p className="text-sm text-white/60">{isCore ? 'Core platform' : 'Module, runs alongside the core platform'}</p>
        </div>
      </PageIntro>

      <section className="bg-hull pb-20 text-white lg:pb-28">
        <div className="shell grid gap-x-6 lg:grid-cols-12">
          <ScenarioFeed ids={item.scenarios} className="lg:col-span-10 lg:col-start-3" />
        </div>
      </section>

      <SubNav items={sections} cta={{ href: `/contact?interest=${item.interest}`, label: 'Book a demo' }} />

      <Section id="does" name={doesLabel}>
        <SectionHeader title={item.line} />
        <div className="grid items-start gap-x-6 gap-y-12 lg:grid-cols-10">
          <CheckList divided items={item.detects} className="lg:col-span-4" />
          <ProductVisual id={item.visual} className="lg:sticky lg:top-40 lg:col-span-6" />
        </div>
      </Section>

      {item.kinds && (
        <Section id="parts" name={item.kinds.name} tone="dark">
          <SectionHeader onDark title={item.kinds.title} />
          <ColumnGrid onDark items={item.kinds.items} />
        </Section>
      )}

      <Section id="outputs" name="What you get" tone="sheet">
        <ColumnGrid items={item.outputs} />
      </Section>

      <Section id="needs" name="What it needs">
        <div className="grid gap-x-6 gap-y-12 lg:grid-cols-10">
          <div className="lg:col-span-5">
            <h2 className="display text-d3">{item.needsTitle ?? 'Starts with what you already have.'}</h2>
            <BulletList items={item.needs} className="mt-8" />
          </div>
          <Callout title={item.note.title} className="lg:col-span-4 lg:col-start-7">
            {item.note.body}
          </Callout>
        </div>
      </Section>

      {hasSpecs && (
        <Section id="specs" name="Specifications" tone="sheet">
          <SpecTable specs={item.specs} />
        </Section>
      )}

      <Section id="related" name="Related" className="border-t border-ink/15">
        <SectionHeader size="d3" title={isCore ? 'Add camera modules to the platform.' : 'The rest of the platform.'} />
        <ColumnGrid
          items={others.map((p) => ({
            meta: p.tier === 'core' ? 'Core' : 'Module',
            title: p.name,
            body: p.line,
            extra: <TextLink href={`/platform/${p.slug}`}>Explore</TextLink>,
          }))}
        />

        <SectionHeader size="d3" title="Services behind it." className="mt-20 lg:mt-28" />
        <ServiceRows only={item.services} size="md" />
      </Section>
    </>
  );
}
