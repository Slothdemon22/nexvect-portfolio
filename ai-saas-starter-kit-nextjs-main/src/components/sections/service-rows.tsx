import { LinkRows } from '@/components/ui/link-rows';
import { services } from '@/content/services';

/** The professional services as link rows. `only` and `exclude` narrow the list. */
export default function ServiceRows({
  only,
  exclude,
  size,
}: {
  only?: string[];
  exclude?: string;
  size?: 'lg' | 'md';
}) {
  const rows = services
    .filter((s) => (!only || only.includes(s.slug)) && s.slug !== exclude)
    .map((s) => ({ href: `/services/${s.slug}`, title: s.name, line: s.line, glyph: s.glyph }));
  return <LinkRows rows={rows} size={size} />;
}
