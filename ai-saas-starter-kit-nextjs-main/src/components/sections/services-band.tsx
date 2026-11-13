import Link from 'next/link';
import { ColumnGrid } from '@/components/ui/column-grid';
import { Section } from '@/components/ui/section';
import { SectionHeader } from '@/components/ui/section-header';
import { TextLink } from '@/components/ui/text-link';
import { services } from '@/content/services';

/** A compact pointer to the professional services, for pages about the platform. */
export default function ServicesBand() {
  return (
    <Section name="Services" tone="sheet">
      <SectionHeader
        size="d3"
        title="Need engineering beyond the platform?"
        lead="Our professional services teams take on computer vision, IoT, cloud and cyber security work on its own."
        action={<TextLink href="/services">All services</TextLink>}
      />
      <ColumnGrid
        columns={4}
        items={services.map((s) => ({
          title: (
            <Link href={`/services/${s.slug}`} className="underline decoration-transparent underline-offset-[6px] transition-colors hover:decoration-signal-deep">
              {s.name}
            </Link>
          ),
          body: s.line,
        }))}
      />
    </Section>
  );
}
