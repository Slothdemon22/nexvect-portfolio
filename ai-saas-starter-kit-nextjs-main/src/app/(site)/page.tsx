import AtAGlance from '@/components/sections/at-a-glance';
import Deployment from '@/components/sections/deployment';
import Faq from '@/components/sections/faq';
import Hero from '@/components/sections/hero';
import IndustryRows from '@/components/sections/industry-rows';
import PilotPath from '@/components/sections/pilot-path';
import PlatformDiagram from '@/components/sections/platform-diagram';
import PlatformPanels from '@/components/sections/platform-panels';
import ServicesBand from '@/components/sections/services-band';
import { Section } from '@/components/ui/section';
import { SectionHeader } from '@/components/ui/section-header';
import { faqs } from '@/content/faqs';
import { securityPoints } from '@/content/site';
import { faqLd, JsonLd } from '@/lib/structured-data';

export default function Home() {
  return (
    <>
      <JsonLd data={faqLd(faqs)} />
      <Hero />
      <AtAGlance />
      <PlatformDiagram />
      <PlatformPanels />

      <Section id="industries" name="Industries">
        <SectionHeader
          title="Set up for the questions your operation asks."
          lead="The same platform, configured for how each kind of site works."
        />
        <IndustryRows />
      </Section>

      <Deployment points={securityPoints} link={{ href: '/platform/security', label: 'Security and deployment in detail' }} />

      <PilotPath />
      <ServicesBand />
      <Faq />
    </>
  );
}
