import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PageIntro } from '@/components/layout/page-intro';
import ServiceRows from '@/components/sections/service-rows';
import { ButtonLink } from '@/components/ui/button';
import { ColumnGrid } from '@/components/ui/column-grid';
import { Glyph } from '@/components/ui/glyph';
import { CheckList } from '@/components/ui/lists';
import { Section } from '@/components/ui/section';
import { SectionHeader } from '@/components/ui/section-header';
import { SubNav } from '@/components/ui/sub-nav';
import { TextLink } from '@/components/ui/text-link';
import { platform } from '@/content/platform';
import { getService, services } from '@/content/services';
import { site } from '@/content/site';
import { JsonLd, offeringLd } from '@/lib/structured-data';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => services.map((s) => ({ slug: s.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const service = getService((await params).slug);
  if (!service) return {};
  return {
    title: service.name,
    description: service.summary,
    alternates: { canonical: `${site.url}/services/${service.slug}` },
  };
}

const sections = [
  { id: 'does', label: 'What we do' },
  { id: 'engage', label: 'How we engage' },
  { id: 'fits', label: 'Where it fits' },
  { id: 'related', label: 'Related' },
];

export default async function ServicePage({ params }: Props) {
  const service = getService((await params).slug);
  if (!service) notFound();

  const related = platform.filter((p) => service.platform.includes(p.slug));
  const contact = `/contact?enquiry=services&interest=${service.interest}`;

  return (
    <>
      <JsonLd data={offeringLd('Service', { name: service.name, description: service.summary, path: `/services/${service.slug}` })} />

      <PageIntro
        crumbs={[{ href: '/services', label: 'Services' }, { label: service.name }]}
        title={service.name}
        lead={service.summary}
      >
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <ButtonLink href={contact}>Talk to us</ButtonLink>
          <p className="text-sm text-white/60">Professional service</p>
        </div>
      </PageIntro>

      <SubNav items={sections} cta={{ href: contact, label: 'Talk to us' }} />

      <Section id="does" name="What we do">
        <SectionHeader
          title={service.line}
          action={<Glyph id={service.glyph} className="hidden size-20 text-signal-deep lg:block" />}
        />
        <CheckList divided columns={2} items={service.does} />
      </Section>

      <Section id="engage" name="How we engage" tone="sheet">
        <ColumnGrid steps items={service.engagements} />
      </Section>

      <Section id="fits" name="Where it fits">
        <p className="display mb-14 max-w-[62rem] text-d4 lg:mb-20">{service.connects}</p>
        <div className="grid gap-x-6 gap-y-12 lg:grid-cols-10">
          <div className="lg:col-span-4">
            <h3 className="title">Deployment</h3>
            <p className="mt-3 text-mute">{service.deployment}</p>
          </div>
          <ul className="border-t border-ink/20 lg:col-span-5 lg:col-start-6">
            {related.map((p) => (
              <li key={p.slug} className="border-b border-ink/20 py-5">
                <TextLink href={`/platform/${p.slug}`}>{p.name}</TextLink>
                <p className="mt-2 text-[0.9375rem] text-mute">{p.line}</p>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section id="related" name="Related" className="border-t border-ink/15">
        <SectionHeader size="d3" title="Other services." />
        <ServiceRows exclude={service.slug} size="md" />
      </Section>
    </>
  );
}
