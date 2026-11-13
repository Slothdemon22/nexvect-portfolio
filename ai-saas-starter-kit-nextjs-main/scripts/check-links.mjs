#!/usr/bin/env node
/**
 * Crawls a running copy of the site and fails if any page or internal link is
 * broken. Start the site first (pnpm build && pnpm start), then:
 *
 *   pnpm check:links                      # http://localhost:3000
 *   pnpm check:links http://localhost:3210
 */
const base = (process.argv[2] ?? 'http://localhost:3000').replace(/\/$/, '');

const get = (path) => fetch(base + path, { redirect: 'follow' });

const sitemap = await (await get('/sitemap.xml')).text();
const pages = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
if (pages.length === 0) {
  console.error('No pages found in the sitemap.');
  process.exit(1);
}

const failures = [];
const links = new Map(); // path -> first page that links to it

for (const page of pages) {
  const res = await get(page);
  if (!res.ok) {
    failures.push(`${res.status}  ${page}  (in sitemap)`);
    continue;
  }
  const html = await res.text();
  for (const [, href] of html.matchAll(/href="(\/[^"#?]*)[^"]*"/g)) {
    if (href.startsWith('/_next') || /\.[a-z0-9]{2,5}$/i.test(href)) continue;
    if (!links.has(href)) links.set(href, page);
  }
}

for (const [href, from] of links) {
  if (pages.includes(href)) continue;
  const res = await get(href);
  if (!res.ok) failures.push(`${res.status}  ${href}  (linked from ${from})`);
}

console.log(`Checked ${pages.length} pages and ${links.size} internal links at ${base}.`);
if (failures.length) {
  console.error(`\n${failures.length} broken:\n` + failures.map((f) => '  ' + f).join('\n'));
  process.exit(1);
}
console.log('All good.');
