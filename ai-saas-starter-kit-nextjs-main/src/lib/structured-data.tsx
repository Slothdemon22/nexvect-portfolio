import { site } from '@/content/site';

/** Renders a schema.org JSON-LD block. */
export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}

export const breadcrumbLd = (crumbs: { href?: string; label: string }[], currentPath?: string) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [{ href: '/', label: 'Home' }, ...crumbs].map((c, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: c.label,
    ...(c.href || currentPath ? { item: `${site.url}${c.href ?? currentPath}` } : {}),
  })),
});

export const faqLd = (items: readonly { q: string; a: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: items.map((i) => ({
    '@type': 'Question',
    name: i.q,
    acceptedAnswer: { '@type': 'Answer', text: i.a },
  })),
});

export const offeringLd = (kind: 'Product' | 'Service', o: { name: string; description: string; path: string }) => ({
  '@context': 'https://schema.org',
  '@type': kind,
  name: o.name,
  description: o.description,
  url: `${site.url}${o.path}`,
  brand: { '@type': 'Organization', name: site.name },
  ...(kind === 'Service' ? { provider: { '@type': 'Organization', name: site.name, url: site.url } } : {}),
});
