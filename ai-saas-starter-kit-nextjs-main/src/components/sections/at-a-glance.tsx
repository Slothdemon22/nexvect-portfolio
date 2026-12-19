import { ColumnGrid } from '@/components/ui/column-grid';
import { LogoBar } from '@/components/ui/proof';
import { glance } from '@/content/site';

/** The strip under the hero: customer logos once they exist, and four plain facts. */
export default function AtAGlance() {
  return (
    <section aria-label="At a glance" className="border-b border-steel bg-white text-ink">
      <LogoBar />
      <div className="shell pb-6 lg:pb-10">
        <ColumnGrid items={glance} columns={4} size="sm" />
      </div>
    </section>
  );
}
