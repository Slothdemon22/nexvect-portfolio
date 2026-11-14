import { industries } from './industries';
import { core, modules } from './platform';
import { services } from './services';

export type NavLink = { href: string; label: string; description?: string };

export type NavGroup = {
  id: string;
  label: string;
  /** Overview page for the group. */
  href: string;
  /** Left-hand summary in the desktop menu. */
  intro: { title: string; body: string; cta: string };
  columns: { title?: string; links: NavLink[] }[];
  /** Path prefixes that mark this group as current. */
  match: string[];
};

/**
 * The one description of the site's structure. The header, mobile menu,
 * footer and sitemap are all generated from it, so they cannot drift apart.
 */
export const navGroups: NavGroup[] = [
  {
    id: 'platform',
    label: 'Platform',
    href: '/platform',
    intro: {
      title: 'The Nexvect platform',
      body: 'Environmental and temperature sensors, gateways and one live view, with tracking and camera modules on top.',
      cta: 'Platform overview',
    },
    columns: [
      {
        title: 'Core',
        links: [{ href: `/platform/${core.slug}`, label: core.name, description: core.line }],
      },
      {
        title: 'Also on the platform',
        links: modules.map((m) => ({ href: `/platform/${m.slug}`, label: m.name, description: m.line })),
      },
      {
        title: 'Trust',
        links: [
          {
            href: '/platform/security',
            label: 'Security & deployment',
            description: 'Where your data is processed and stored, and who can see it.',
          },
        ],
      },
    ],
    match: ['/platform'],
  },
  {
    id: 'industries',
    label: 'Industries',
    href: '/industries',
    intro: {
      title: 'Built around your operation',
      body: 'The same platform, set up for the questions each industry asks.',
      cta: 'All industries',
    },
    columns: [
      { links: industries.map((i) => ({ href: `/industries/${i.slug}`, label: i.name, description: i.line })) },
    ],
    match: ['/industries'],
  },
  {
    id: 'services',
    label: 'Services',
    href: '/services',
    intro: {
      title: 'Professional services',
      body: 'Engineering we take on for manufacturers, with the platform or on its own.',
      cta: 'All services',
    },
    columns: [
      { links: services.map((s) => ({ href: `/services/${s.slug}`, label: s.name, description: s.line })) },
    ],
    match: ['/services'],
  },
  {
    id: 'company',
    label: 'Company',
    href: '/about',
    intro: {
      title: 'About Nexvect',
      body: 'Practical technology for teams on the floor, and the people who build it.',
      cta: 'About us',
    },
    columns: [
      {
        links: [
          { href: '/about', label: 'About', description: 'Our mission, what we stand for and the founders.' },
          { href: '/contact', label: 'Contact', description: 'Book a demo or talk to us about a pilot.' },
        ],
      },
    ],
    match: ['/about', '/contact'],
  },
];

export const legalLinks: NavLink[] = [
  { href: '/privacy', label: 'Privacy' },
  { href: '/terms', label: 'Terms' },
];

/** Every page path on the site, in menu order. Used by the sitemap and the link check. */
export const allPaths = (): string[] => {
  const paths = ['/'];
  for (const group of navGroups) {
    paths.push(group.href);
    for (const column of group.columns) for (const link of column.links) paths.push(link.href);
  }
  for (const link of legalLinks) paths.push(link.href);
  return [...new Set(paths)];
};
