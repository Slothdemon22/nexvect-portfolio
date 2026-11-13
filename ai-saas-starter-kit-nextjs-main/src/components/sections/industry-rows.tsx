import { LinkRows } from '@/components/ui/link-rows';
import { industries } from '@/content/industries';

export default function IndustryRows({ exclude, size }: { exclude?: string; size?: 'lg' | 'md' }) {
  const rows = industries
    .filter((i) => i.slug !== exclude)
    .map((i) => ({ href: `/industries/${i.slug}`, title: i.name, line: i.line, glyph: i.glyph }));
  return <LinkRows rows={rows} size={size} />;
}
