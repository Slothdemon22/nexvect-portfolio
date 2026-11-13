import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ScenarioFeed from '@/components/feed/scenario-feed';
import { PageIntro } from '@/components/layout/page-intro';
import IndustryRows from '@/components/sections/industry-rows';
import PilotPath from '@/components/sections/pilot-path';
import ServiceRows from '@/components/sections/service-rows';
import { ButtonLink } from '@/components/ui/button';
import { ColumnGrid } from '@/components/ui/column-grid';
import { ArrowRight } from '@/components/ui/icons';
import { Section } from '@/components/ui/section';
import { SectionHeader } from '@/components/ui/section-header';
import { SubNav } from '@/components/ui/sub-nav';
import { TextLink } from '@/components/ui/text-link';
import { getIndustry, industries } from '@/content/industries';
import { platform } from '@/content/platform';
import { site } from '@/content/site';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => industries.map((i) => ({ slug: i.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const industry = getIndustry((await params).slug);
  if (!industry) return {};
  return {
    title: industry.name,
    description: industry.summary,
    alternates: { canonical: `${site.url}/industries/${industry.slug}` },
  };
}

const sections = [
  { id: 'answers', label: 'What it answers' },
  { id: 'deploy', label: 'What you would deploy' },
  { id: 'getting-started', label: 'Getting started' },
  { id: 'related', label: 'Related' },
];

export default async function IndustryPage({ params }: Props) {
  const industry = getIndustry((await params).slug);
  if (!industry) notFound();

  const deployed = platform.filter((p) => industry.platform.includes(p.slug));
  const contact = `/contact?interest=${industry.interest}`;

  return (
    <>
      <PageIntro
        crumbs={[{ href: '/industries', label: 'Industries' }, { label: industry.name }]}
        title={industry.name}
        lead={industry.summary}
      >
        <ButtonLink href={contact}>Book a demo</ButtonLink>
      </PageIntro>

      <section className="bg-hull pb-20 text-white lg:pb-28">
        <div className="shell grid gap-x-6 lg:grid-cols-12">
          <ScenarioFeed ids={industry.scenarios} className="lg:col-span-10 lg:col-start-3" />
        </div>
      </section>

      <SubNav items={sections} cta={{ href: contact, label: 'Book a demo' }} />

      <Section id="answers" name="What it answers">
        <SectionHeader title={industry.line} />
        <ul className="border-t border-ink/20">
          {industry.useCases.map((u) => (
            <li key={u.title} className="grid gap-x-6 gap-y-3 border-b border-ink/20 py-7 lg:grid-cols-10 lg:py-9">
              <h3 className="title lg:col-span-4">{u.title}</h3>
              <p className="text-mute lg:col-span-4">{u.body}</p>
              <p className="lg:col-span-2 lg:text-right">
                <Link
                  href={u.href}
                  className="group/a inline-flex items-center gap-2 text-[0.9375rem] font-medium underline decoration-ink/40 underline-offset-[6px] hover:decoration-signal-deep"
                >
                  {u.answer}
                  <ArrowRight className="size-4 transition-transform duration-300 group-hover/a:translate-x-1" />
                </Link>
              </p>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="deploy" name="What you would deploy" tone="dark">
        <SectionHeader
          onDark
          title="The core platform, plus the modules that fit."
          lead="A typical setup for this kind of site. The pilot decides what you actually need."
        />
        <ColumnGrid
          onDark
          columns={deployed.length >= 4 ? 4 : 3}
          items={deployed.map((p) => ({
            meta: p.tier === 'core' ? 'Core' : 'Module',
            title: p.name,
            body: p.line,
            extra: (
              <TextLink href={`/platform/${p.slug}`} onDark>
                Explore
              </TextLink>
            ),
          }))}
        />
      </Section>

      <PilotPath />

      <Section id="related" name="Related" className="border-t border-ink/15">
        <SectionHeader size="d3" title="Services that support it." />
        <ServiceRows only={industry.services} size="md" />

        <SectionHeader size="d3" title="Other industries." className="mt-20 lg:mt-28" />
        <IndustryRows exclude={industry.slug} size="md" />
      </Section>
    </>
  );
}
