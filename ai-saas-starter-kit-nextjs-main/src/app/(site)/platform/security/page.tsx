import type { Metadata } from 'next';
import { PageIntro } from '@/components/layout/page-intro';
import Deployment from '@/components/sections/deployment';
import { ButtonLink } from '@/components/ui/button';
import { ColumnGrid } from '@/components/ui/column-grid';
import { CheckList } from '@/components/ui/lists';
import { CertificationRow } from '@/components/ui/proof';
import { Section } from '@/components/ui/section';
import { SectionHeader } from '@/components/ui/section-header';
import { SubNav } from '@/components/ui/sub-nav';
import { TextLink } from '@/components/ui/text-link';
import { getService } from '@/content/services';
import { securityPoints, site } from '@/content/site';

export const metadata: Metadata = {
  title: 'Security & deployment',
  description:
    'Where Nexvect processes and stores your data, who can see it, and how the system itself is secured. On-prem, hybrid and cloud deployment.',
  alternates: { canonical: `${site.url}/platform/security` },
};

/**
 * DRAFT: every statement here restates a commitment made elsewhere on the
 * site. Review with whoever owns security before launch.
 */
const collected = [
  {
    title: 'Sensor and tag telemetry',
    body: 'Sensors send temperature, and environmental sensors and tags also send signal strength (RSSI) and location, through the gateways on your site.',
  },
  {
    title: 'Camera video',
    body: 'Camera modules analyse video from your existing CCTV. With on-prem or hybrid deployment, video is processed and stored on site.',
  },
  {
    title: 'Events and evidence',
    body: 'Alerts, verified steps and deviations are logged with a timestamp, and with a short clip where a camera is involved.',
  },
];

const sections = [
  { id: 'deployment', label: 'Deployment' },
  { id: 'data', label: 'What is collected' },
  { id: 'access', label: 'Access and privacy' },
  { id: 'system', label: 'Securing the system' },
  { id: 'review', label: 'Your security review' },
];

export default function SecurityPage() {
  const cyber = getService('cyber-security')!;

  return (
    <>
      <PageIntro
        crumbs={[{ href: '/platform', label: 'Platform' }, { label: 'Security & deployment' }]}
        title="Your data stays where you decide."
        lead="Nexvect puts sensors, gateways and cameras on your network. This page sets out where their data is processed, where it is stored and who can see it."
      >
        <ButtonLink href="/contact?interest=security">Talk to us about security</ButtonLink>
      </PageIntro>

      <SubNav items={sections} cta={{ href: '/contact?interest=security', label: 'Talk to us' }} />

      <Deployment title="Three ways to deploy." />

      <Section id="data" name="What is collected">
        <SectionHeader
          title="What the system collects."
          lead="Which of these leave your site depends on the deployment model you choose."
        />
        <ColumnGrid items={collected} />
      </Section>

      <Section id="access" name="Access and privacy" tone="sheet">
        <SectionHeader title="Seen only by the people who should see it." />
        <ColumnGrid items={securityPoints} />
        <CertificationRow className="mt-4" />
      </Section>

      <Section id="system" name="Securing the system">
        <SectionHeader
          title="A system that watches the site must not become a way into it."
          lead="Every deployment puts devices on a network. Security is built in from the start, by the same team that runs our cyber security practice."
          action={<TextLink href="/services/cyber-security">Cyber security services</TextLink>}
        />
        <p className="mb-4 text-sm font-medium text-mute">What that practice covers</p>
        <CheckList divided columns={2} items={cyber.does} />
      </Section>

      <Section id="review" name="Your security review" tone="dark">
        <div className="grid items-end gap-x-6 gap-y-10 lg:grid-cols-10">
          <div className="lg:col-span-7">
            <h2 className="display text-d2">Bring your security team to the first call.</h2>
            <p className="mt-6 max-w-[54ch] text-lead text-white/70">
              Ask us for the architecture of the deployment model you are considering. We would rather answer the hard
              questions before a pilot than after it.
            </p>
          </div>
          <div className="lg:col-span-3 lg:justify-self-end">
            <ButtonLink href="/contact?interest=security">Start the conversation</ButtonLink>
          </div>
        </div>
      </Section>
    </>
  );
}
