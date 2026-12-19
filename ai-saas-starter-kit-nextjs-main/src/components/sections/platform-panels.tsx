import { Section } from '@/components/ui/section';
import { SectionHeader } from '@/components/ui/section-header';
import { TextLink } from '@/components/ui/text-link';
import CorePanel from '@/components/platform/core-panel';
import ModuleGrid from '@/components/platform/module-grid';
import { Eyebrow } from '@/components/platform/eyebrow';

export { CorePanel, ModuleGrid };

/** Core plus modules, as one section. Used on the home page and the platform overview. */
export default function PlatformPanels({ heading = true }: { heading?: boolean }) {
  return (
    <Section id="platform" name="Platform" tone="sheet" className="border-t border-steel">
      {heading && (
        <SectionHeader
          title="One platform. Start with the readings that matter."
          lead="Begin with environmental and temperature monitoring. Add tracking and camera modules to the same gateways when you need them."
          action={<TextLink href="/platform">Platform overview</TextLink>}
        />
      )}

      <CorePanel />

      <div className="mt-20 border-t border-ink/15 pt-10 lg:mt-28 lg:pt-14">
        <div className="mb-12 max-w-[40rem]">
          <Eyebrow>Modules</Eyebrow>
          <h3 className="display mt-4 text-d3">Tracking and camera AI, on the same platform.</h3>
        </div>
        <ModuleGrid />
      </div>
    </Section>
  );
}
