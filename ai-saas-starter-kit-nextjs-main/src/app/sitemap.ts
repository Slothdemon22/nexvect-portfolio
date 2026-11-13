import type { MetadataRoute } from 'next';
import { allPaths } from '@/content/nav';
import { site } from '@/content/site';

/** Generated from the navigation, so a page in the menu is always in the sitemap. */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return allPaths().map((path) => {
    const depth = path.split('/').filter(Boolean).length;
    const legal = path === '/privacy' || path === '/terms';
    return {
      url: `${site.url}${path === '/' ? '' : path}`,
      lastModified,
      changeFrequency: legal ? 'yearly' : path === '/' ? 'weekly' : 'monthly',
      priority: legal ? 0.2 : path === '/' ? 1 : depth === 1 ? 0.9 : 0.8,
    };
  });
}
