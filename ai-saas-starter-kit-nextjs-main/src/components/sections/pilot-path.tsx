import { ColumnGrid } from '@/components/ui/column-grid';
import { Section } from '@/components/ui/section';
import { SectionHeader } from '@/components/ui/section-header';
import { pilotPath } from '@/content/site';

export default function PilotPath({ id = 'getting-started' }: { id?: string }) {
  return (
    <Section id={id} name="Getting started">
      <SectionHeader
        title="Start with one line. Prove it. Then scale."
        lead="Every engagement begins as a pilot with success criteria agreed before any hardware goes in."
      />
      <ColumnGrid steps columns={4} items={pilotPath.map((s) => ({ title: s.title, body: s.body, meta: s.time }))} />
    </Section>
  );
}
