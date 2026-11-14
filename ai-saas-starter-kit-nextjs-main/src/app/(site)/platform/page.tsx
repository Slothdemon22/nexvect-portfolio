import type { Metadata } from 'next';
import Link from 'next/link';
import { PageIntro } from '@/components/layout/page-intro';
import Deployment from '@/components/sections/deployment';
import PilotPath from '@/components/sections/pilot-path';
import PlatformDiagram from '@/components/sections/platform-diagram';
import PlatformPanels from '@/components/sections/platform-panels';
import { ButtonLink } from '@/components/ui/button';
import { ColumnGrid } from '@/components/ui/column-grid';
import { CheckList } from '@/components/ui/lists';
import { Section } from '@/components/ui/section';
import { SectionHeader } from '@/components/ui/section-header';
import { TextLink } from '@/components/ui/text-link';
import { platform } from '@/content/platform';
import { securityPoints, site } from '@/content/site';

export const metadata: Metadata = {
  title: 'Platform',
  description:
    'The Nexvect platform: environmental and temperature sensors, gateways and one live view, with modules for asset and worker tracking, workforce monitoring, process compliance and security.',
  alternates: { canonical: `${site.url}/platform` },
};

export default function PlatformPage() {
  return (
    <>
      <PageIntro
        title="One platform for every reading on your site."
        lead="Environmental and temperature sensors report through gateways to one live view. Tracking and camera modules add where people and assets are, and what is happening around them."
      >
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/contact">Book a demo</ButtonLink>
          <ButtonLink href="#how-it-works" variant="outline-light">
            See how it works
          </ButtonLink>
        </div>
      </PageIntro>

      <PlatformDiagram />
      <PlatformPanels heading={false} />

      <Section name="Coverage">
        <SectionHeader title="What each part covers." />
        <ColumnGrid
          columns={4}
          items={platform.map((p) => ({
            meta: p.tier === 'core' ? 'Core' : 'Module',
            title: (
              <Link href={`/platform/${p.slug}`} className="underline decoration-transparent underline-offset-[6px] transition-colors hover:decoration-signal-deep">
                {p.name}
              </Link>
            ),
            extra: <CheckList items={p.detects.slice(0, 5)} className="text-mute" />,
          }))}
        />
      </Section>

      <Deployment>
        <ColumnGrid items={securityPoints} />
        <TextLink href="/platform/security" className="mt-2">
          Security and deployment in detail
        </TextLink>
      </Deployment>

      <PilotPath />
    </>
  );
}
