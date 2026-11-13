'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

export type SubNavItem = { id: string; label: string };

/** Sticky in-page navigation for detail pages. Highlights the section in view. */
export function SubNav({ items, cta }: { items: SubNavItem[]; cta?: { href: string; label: string } }) {
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    const sections = items.map((i) => document.getElementById(i.id)).filter((el): el is HTMLElement => Boolean(el));
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length) setActive(visible[0].target.id);
      },
      // A thin band a little below the header: whichever section crosses it is current.
      { rootMargin: '-25% 0px -70% 0px' }
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [items]);

  return (
    <nav
      aria-label="On this page"
      className="sticky top-[4.5rem] z-30 border-b border-ink/15 bg-paper/95 backdrop-blur-md lg:top-20"
    >
      <div className="shell flex items-center justify-between gap-6">
        <ul className="-mx-3 flex overflow-x-auto [scrollbar-width:none]">
          {items.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                aria-current={active === item.id ? 'true' : undefined}
                className={cn(
                  'relative block px-3 py-4 text-[0.9375rem] font-medium whitespace-nowrap transition-colors',
                  'after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:bg-ink after:transition-opacity',
                  active === item.id ? 'text-ink after:opacity-100' : 'text-mute after:opacity-0 hover:text-ink'
                )}
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
        {cta && (
          <Link
            href={cta.href}
            className="hidden shrink-0 text-[0.9375rem] font-medium underline decoration-ink/40 underline-offset-[6px] hover:decoration-signal-deep md:block"
          >
            {cta.label}
          </Link>
        )}
      </div>
    </nav>
  );
}
