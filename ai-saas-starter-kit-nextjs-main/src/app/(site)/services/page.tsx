import type { Metadata } from 'next';
import { PageIntro } from '@/components/layout/page-intro';
import PilotPath from '@/components/sections/pilot-path';
import PlatformPanels from '@/components/sections/platform-panels';
import ServiceRows from '@/components/sections/service-rows';
import { ButtonLink } from '@/components/ui/button';
import { Section } from '@/components/ui/section';
import { site } from '@/content/site';

export const metadata: Metadata = {
  title: 'Professional services',
  description:
    'Nexvect professional services: computer vision, IoT, cloud and cyber security engineering, with the platform or on its own.',
  alternates: { canonical: `${site.url}/services` },
};

export default function ServicesPage() {
  return (
    <>
      <PageIntro
        title="Professional services."
        lead="Four engineering practices. They come together in every Nexvect deployment, and each can be engaged on its own."
      >
        <ButtonLink href="/contact?enquiry=services">Talk to us</ButtonLink>
      </PageIntro>

      <Section name="Services">
        <ServiceRows />
      </Section>

      <PlatformPanels />
      <PilotPath />
    </>
  );
}
