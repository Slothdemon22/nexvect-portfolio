import Link from 'next/link';
import { legalLinks, navGroups } from '@/content/nav';
import { company, site } from '@/content/site';
import { getCurrentYear } from '@/lib/utils';
import FooterCta from './footer-cta';
import { Wordmark } from './wordmark';

const linkClass = 'text-white/70 underline-offset-4 transition-colors hover:text-white hover:underline';

export default function Footer() {
  return (
    <footer className="bg-hull text-white">
      <FooterCta />

      <div className="shell grid gap-x-6 gap-y-12 py-16 lg:grid-cols-12 lg:py-20">
        <div className="lg:col-span-3">
          <Link href="/" aria-label={`${site.name} home`} className="inline-block">
            <Wordmark />
          </Link>
          <p className="mt-6 max-w-[30ch] text-[0.9375rem] text-white/60">
            Environmental and temperature monitoring, tracking and camera AI for industrial sites.
          </p>
          <a href={`mailto:${site.email}`} className={`${linkClass} mt-6 inline-block text-[0.9375rem]`}>
            {site.email}
          </a>
          {company.linkedin && (
            <a href={company.linkedin} target="_blank" rel="noopener noreferrer" className={`${linkClass} mt-2 block text-[0.9375rem]`}>
              LinkedIn
            </a>
          )}
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4 lg:col-span-9">
          {navGroups.map((group) => (
            <div key={group.id}>
              <h3 className="text-sm font-medium text-white/50">
                <Link href={group.href} className="hover:text-white">
                  {group.label}
                </Link>
              </h3>
              <ul className="mt-5 space-y-3 text-[0.9375rem]">
                {group.columns
                  .flatMap((c) => c.links)
                  .map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className={linkClass}>
                        {link.label}
                      </Link>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-white/15">
        <div className="shell flex flex-wrap items-center justify-between gap-x-8 gap-y-2 py-6 text-sm text-white/50">
          <p>
            &copy; {getCurrentYear()} {company.legalName ?? site.name}. All rights reserved.
            {company.address && <span className="ml-3">{company.address}</span>}
          </p>
          <ul className="flex gap-6">
            {legalLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="underline-offset-4 hover:text-white hover:underline">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
