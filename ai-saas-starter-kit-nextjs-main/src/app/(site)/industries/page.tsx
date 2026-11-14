import type { Metadata } from 'next';
import { PageIntro } from '@/components/layout/page-intro';
import IndustryRows from '@/components/sections/industry-rows';
import PilotPath from '@/components/sections/pilot-path';
import PlatformPanels from '@/components/sections/platform-panels';
import { ButtonLink } from '@/components/ui/button';
import { Section } from '@/components/ui/section';
import { site } from '@/content/site';

export const metadata: Metadata = {
  title: 'Industries',
  description:
    'How Nexvect is used in cold chain and pharma, manufacturing, and warehousing and logistics: environmental and temperature monitoring, tracking and camera AI.',
  alternates: { canonical: `${site.url}/industries` },
};

export default function IndustriesPage() {
  return (
    <>
      <PageIntro
        title="Set up for the questions your operation asks."
        lead="The platform is the same everywhere. What changes is where the sensors and gateways go, what limits you set and which modules you switch on."
      >
        <ButtonLink href="/contact">Book a demo</ButtonLink>
      </PageIntro>

      <Section name="Industries">
        <IndustryRows />
      </Section>

      <PlatformPanels />
      <PilotPath />
    </>
  );
}
