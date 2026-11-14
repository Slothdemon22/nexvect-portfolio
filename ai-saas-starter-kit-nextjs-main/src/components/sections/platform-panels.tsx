import ProductVisual from '@/components/feed/product-visuals';
import { CheckList } from '@/components/ui/lists';
import { Section } from '@/components/ui/section';
import { SectionHeader } from '@/components/ui/section-header';
import { TextLink } from '@/components/ui/text-link';
import { core, modules, type PlatformItem } from '@/content/platform';
import { cn } from '@/lib/utils';

/** The core platform: the one large panel. */
export function CorePanel() {
  return (
    <article className="grid items-center gap-x-6 gap-y-10 border-t border-white/20 pt-10 lg:grid-cols-10 lg:pt-14">
      <div className="lg:col-span-4">
        <p className="text-sm font-medium text-signal">Core platform</p>
        <h3 className="display mt-4 text-d3">{core.name}</h3>
        <p className="mt-5 text-white/70">{core.summary}</p>
        <CheckList items={core.points} onDark className="mt-7" />
        <TextLink href={`/platform/${core.slug}`} onDark className="mt-9">
          Explore environmental monitoring
        </TextLink>
      </div>
      <ProductVisual id={core.visual} className="lg:col-span-6" />
    </article>
  );
}

/** The modules (tracking and camera AI): smaller, equal panels that sit under the core. */
export function ModuleGrid({ items = modules }: { items?: PlatformItem[] }) {
  return (
    <ul className={cn('grid gap-x-6 gap-y-14 md:grid-cols-2', items.length % 2 === 1 && 'lg:grid-cols-3')}>
      {items.map((m) => (
        <li key={m.slug} className="flex flex-col">
          <ProductVisual id={m.visual} />
          <h3 className="title mt-6">{m.name}</h3>
          <p className="mt-3 text-white/70">{m.line}</p>
          <TextLink href={`/platform/${m.slug}`} onDark className="mt-5 self-start">
            Explore module
          </TextLink>
        </li>
      ))}
    </ul>
  );
}

/** Core plus modules, as one section. Used on the home page and the platform overview. */
export default function PlatformPanels({ heading = true }: { heading?: boolean }) {
  return (
    <Section id="platform" name="Platform" tone="dark" className="border-t border-white/10">
      {heading && (
        <SectionHeader
          onDark
          title="One platform. Start with the readings that matter."
          lead="Begin with environmental and temperature monitoring. Add tracking and camera modules to the same gateways when you need them."
          action={
            <TextLink href="/platform" onDark>
              Platform overview
            </TextLink>
          }
        />
      )}

      <CorePanel />

      <div className="mt-20 border-t border-white/20 pt-10 lg:mt-28 lg:pt-14">
        <div className="mb-12 max-w-[40rem]">
          <p className="text-sm font-medium text-signal">Modules</p>
          <h3 className="display mt-4 text-d3">Tracking and camera AI, on the same platform.</h3>
        </div>
        <ModuleGrid />
      </div>
    </Section>
  );
}
