'use client';

import { AnimatePresence, motion } from 'framer-motion';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ButtonLink } from '@/components/ui/button';
import { ArrowRight, ChevronDown, Plus } from '@/components/ui/icons';
import { navGroups, type NavGroup } from '@/content/nav';
import { site } from '@/content/site';
import { dur, ease, spring, stagger } from '@/lib/motion';
import { useReducedMotionSafe } from '@/lib/use-reduced';
import { cn } from '@/lib/utils';
import ThemeToggle from './theme-toggle';
import { Wordmark } from './wordmark';

const isCurrent = (group: NavGroup, pathname: string) =>
  group.match.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));

const itemVariants = {
  hidden: { opacity: 0, y: 4 },
  shown: { opacity: 1, y: 0, transition: { duration: dur.base, ease: ease.outExpo } },
};

/**
 * The dropdown. The panel opens with a fade, a 6px drop and a slight scale
 * (0.98 to 1); its links follow with the tight stagger. Switching between
 * menus while one is open only swaps the content.
 */
function MenuPanel({ group, onNavigate, reduced }: { group: NavGroup; onNavigate: () => void; reduced: boolean }) {
  const single = group.columns.length === 1;
  return (
    <motion.div
      id={`menu-${group.id}`}
      className="absolute inset-x-0 top-full origin-top border-y border-steel bg-sheet shadow-[0_24px_48px_-24px_rgba(15,23,42,0.18)]"
      initial={reduced ? false : { opacity: 0, y: -6, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: dur.base, ease: ease.outExpo } }}
      exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, y: -4, transition: { duration: dur.fast, ease: ease.in } }}
    >
      <motion.div
        key={group.id}
        className="shell grid grid-cols-12 gap-x-6 py-10"
        initial={reduced ? false : 'hidden'}
        animate="shown"
        variants={{ hidden: {}, shown: { transition: { staggerChildren: stagger.tight, delayChildren: 0.04 } } }}
      >
        <motion.div variants={itemVariants} className="col-span-4 pr-8">
          <p className="display text-d4">{group.intro.title}</p>
          <p className="mt-3 max-w-[34ch] text-[0.9375rem] text-mute">{group.intro.body}</p>
          <Link
            href={group.href}
            onClick={onNavigate}
            className="link-host mt-6 inline-flex items-center gap-2.5 text-[0.9375rem] font-medium [--link-rule:rgb(var(--ink-rgb)/0.3)]"
          >
            <span className="link-line">{group.intro.cta}</span>
            <ArrowRight className="link-arrow" />
          </Link>
        </motion.div>

        <div
          className="col-span-8 grid gap-x-6 gap-y-8 border-l border-steel pl-8"
          style={{ gridTemplateColumns: `repeat(${single ? 2 : group.columns.length}, minmax(0, 1fr))` }}
        >
          {group.columns.map((column, i) => (
            <div key={column.title ?? i} className={single ? 'col-span-2' : undefined}>
              {column.title && <p className="mb-4 text-sm font-medium text-mute">{column.title}</p>}
              <ul className={cn('grid gap-y-5', single && 'grid-cols-2 gap-x-6')}>
                {column.links.map((link) => (
                  <motion.li key={link.href} variants={itemVariants}>
                    <Link href={link.href} onClick={onNavigate} className="group/item block">
                      <span className="font-medium underline decoration-transparent underline-offset-[6px] transition-colors group-hover/item:decoration-signal">
                        {link.label}
                      </span>
                      {link.description && (
                        <span className="mt-1 block text-sm leading-snug text-mute">{link.description}</span>
                      )}
                    </Link>
                  </motion.li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function Header() {
  const pathname = usePathname();
  const reduced = useReducedMotionSafe();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menu, setMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileGroup, setMobileGroup] = useState<string | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const buttonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const closeTimer = useRef<number | undefined>(undefined);
  const openTimer = useRef<number | undefined>(undefined);
  const pinned = useRef(false);

  const cancelClose = useCallback(() => window.clearTimeout(closeTimer.current), []);
  const cancelOpen = useCallback(() => window.clearTimeout(openTimer.current), []);
  const closeMenu = useCallback(() => {
    cancelClose();
    cancelOpen();
    setMenu(null);
  }, [cancelClose, cancelOpen]);

  // Never hide while a menu is open, the phone menu is open, or focus is inside the header.
  pinned.current = menu !== null || mobileOpen;

  // Solid after 24px of scroll. Hides on a fast scroll down, comes back on any scroll up.
  useEffect(() => {
    let lastY = window.scrollY;
    let lastT = performance.now();
    const onScroll = () => {
      const y = window.scrollY;
      const t = performance.now();
      const dy = y - lastY;
      const speed = dy / Math.max(1, t - lastT); // px per ms
      lastY = y;
      lastT = t;
      setScrolled(y > 24);
      const focusInside = headerRef.current?.contains(document.activeElement);
      if (y < 120 || pinned.current || focusInside) setHidden(false);
      else if (dy > 0 && speed > 0.6) setHidden(true);
      else if (dy < -2) setHidden(false);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Navigating anywhere closes everything and brings the header back.
  useEffect(() => {
    setMenu(null);
    setMobileOpen(false);
    setMobileGroup(null);
    setHidden(false);
  }, [pathname]);

  // Desktop menu: Escape returns focus to its button; a click outside closes it.
  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      buttonRefs.current[menu]?.focus();
      setMenu(null);
    };
    const onPointer = (e: PointerEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) setMenu(null);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onPointer);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onPointer);
    };
  }, [menu]);

  useEffect(() => {
    if (!mobileOpen) return;
    document.documentElement.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMobileOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      document.documentElement.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [mobileOpen]);

  const solid = scrolled || mobileOpen || menu !== null;
  const openGroup = navGroups.find((g) => g.id === menu);

  return (
    <>
      <motion.header
        ref={headerRef}
        initial={false}
        animate={{ y: hidden && !pinned.current ? '-100%' : '0%' }}
        transition={reduced ? { duration: 0 } : spring.ui}
        onPointerEnter={cancelClose}
        onPointerLeave={(e) => {
          if (e.pointerType !== 'mouse') return;
          cancelOpen();
          // Hover intent: a short grace period so the menu doesn't flicker shut.
          if (menu) closeTimer.current = window.setTimeout(() => setMenu(null), 150);
        }}
        onFocus={() => setHidden(false)}
        onBlur={(e) => {
          if (menu && !e.currentTarget.contains(e.relatedTarget as Node | null)) setMenu(null);
        }}
        className={cn(
          'fixed inset-x-0 top-0 z-50 border-b text-ink transition-[background-color,border-color] duration-[var(--dur-fast)] ease-[var(--ease-out-expo)]',
          solid ? 'border-steel bg-sheet' : 'border-transparent bg-transparent'
        )}
      >
        <div className="shell flex h-[4.5rem] items-center justify-between lg:h-20">
          <Link href="/" aria-label={`${site.name} home`}>
            <Wordmark />
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            {navGroups.map((group) => {
              const open = menu === group.id;
              const current = isCurrent(group, pathname);
              return (
                <div
                  key={group.id}
                  onPointerEnter={(e) => {
                    if (e.pointerType !== 'mouse') return;
                    cancelClose();
                    cancelOpen();
                    // Already open: switch at once. Closed: open after a short intent delay.
                    if (menu) setMenu(group.id);
                    else openTimer.current = window.setTimeout(() => setMenu(group.id), 80);
                  }}
                  onPointerLeave={cancelOpen}
                >
                  <button
                    ref={(el) => {
                      buttonRefs.current[group.id] = el;
                    }}
                    type="button"
                    aria-expanded={open}
                    aria-controls={`menu-${group.id}`}
                    onClick={() => {
                      cancelOpen();
                      setMenu(open ? null : group.id);
                    }}
                    className={cn(
                      'relative flex h-11 items-center gap-1.5 px-3.5 text-[0.9375rem] font-medium transition-colors',
                      'after:absolute after:inset-x-3.5 after:bottom-1.5 after:h-0.5 after:origin-left after:bg-signal after:transition-transform after:duration-300',
                      open || current ? 'text-ink' : 'text-mute hover:text-ink',
                      current ? 'after:scale-x-100' : 'after:scale-x-0'
                    )}
                  >
                    {group.label}
                    <ChevronDown className={cn('transition-transform duration-[var(--dur-fast)] ease-[var(--ease-out-expo)]', open && 'rotate-180')} />
                  </button>
                </div>
              );
            })}
            <ButtonLink href="/contact" className="ml-4 h-10 px-5">
              Book a demo
            </ButtonLink>
            <ThemeToggle className="ml-3" />
          </nav>

          <ThemeToggle className="ml-auto mr-2 lg:hidden" />
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            className="-mr-2 flex size-11 items-center justify-center lg:hidden"
          >
            <span className="sr-only">{mobileOpen ? 'Close menu' : 'Open menu'}</span>
            <span aria-hidden className="relative block h-3.5 w-6">
              <span className={cn('absolute left-0 h-0.5 w-6 bg-ink transition-transform duration-300', mobileOpen ? 'top-1.5 rotate-45' : 'top-0')} />
              <span className={cn('absolute left-0 h-0.5 w-6 bg-ink transition-transform duration-300', mobileOpen ? 'top-1.5 -rotate-45' : 'top-3')} />
            </span>
          </button>
        </div>

        <AnimatePresence>{openGroup && <MenuPanel key="panel" group={openGroup} onNavigate={closeMenu} reduced={reduced} />}</AnimatePresence>
      </motion.header>

      {/* Mobile menu: outside <header>, whose backdrop filter would otherwise trap a fixed child. */}
      <div
        id="mobile-menu"
        hidden={!mobileOpen}
        className="fixed inset-x-0 top-[4.5rem] bottom-0 z-40 overflow-y-auto bg-hull text-white lg:hidden"
      >
        <nav aria-label="Mobile" className="shell flex min-h-full flex-col pt-6 pb-10">
          <ul className="border-t border-white/15">
            {navGroups.map((group) => {
              const open = mobileGroup === group.id;
              return (
                <li key={group.id} className="border-b border-white/15">
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={`mobile-${group.id}`}
                    onClick={() => setMobileGroup(open ? null : group.id)}
                    className="display flex w-full items-center justify-between py-5 text-left text-[1.75rem]"
                  >
                    {group.label}
                    <Plus className={cn('size-6 transition-transform duration-300', open && 'rotate-45')} />
                  </button>
                  <ul id={`mobile-${group.id}`} hidden={!open} className="space-y-4 pb-6">
                    <li>
                      <Link href={group.href} className="font-medium text-signal">
                        {group.intro.cta}
                      </Link>
                    </li>
                    {group.columns
                      .flatMap((c) => c.links)
                      .filter((link) => link.href !== group.href)
                      .map((link) => (
                        <li key={link.href}>
                          <Link href={link.href} className="text-white/85">
                            {link.label}
                          </Link>
                        </li>
                      ))}
                  </ul>
                </li>
              );
            })}
          </ul>
          <div className="mt-auto pt-10">
            <ButtonLink href="/contact" className="w-full">
              Book a demo
            </ButtonLink>
            <a href={`mailto:${site.email}`} className="mt-5 block text-center text-white/70 underline underline-offset-4">
              {site.email}
            </a>
          </div>
        </nav>
      </div>
    </>
  );
}
