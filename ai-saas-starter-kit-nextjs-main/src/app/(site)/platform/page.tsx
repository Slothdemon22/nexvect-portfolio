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
    'The Nexvect platform: tags and gateways that put every worker, asset and reading on one live map, with camera modules for workforce monitoring, process compliance and security.',
  alternates: { canonical: `${site.url}/platform` },
};

export default function PlatformPage() {
  return (
    <>
      <PageIntro
        title="One platform for where everything is, and what is happening around it."
        lead="Tags and gateways put every worker, asset and reading on a live map of your site. Camera modules add safety, compliance and security on the CCTV you already own."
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
