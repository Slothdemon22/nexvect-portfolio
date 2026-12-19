import { IndustryRowList, type IndustryRow } from '@/components/industries/industry-rows';
import { industries } from '@/content/industries';

/** Short names for the cursor label ("View cold chain"). */
const SHORT: Record<string, string> = {
  'cold-chain-pharma': 'cold chain',
  manufacturing: 'manufacturing',
  'warehousing-logistics': 'warehousing',
};

export default function IndustryRows({ exclude, size }: { exclude?: string; size?: 'lg' | 'md' }) {
  const rows: IndustryRow[] = industries
    .filter((i) => i.slug !== exclude)
    .map((i) => ({ href: `/industries/${i.slug}`, title: i.name, line: i.line, glyph: i.glyph as IndustryRow['glyph'], short: SHORT[i.slug] ?? i.name.toLowerCase() }));
  return <IndustryRowList rows={rows} size={size} />;
}
