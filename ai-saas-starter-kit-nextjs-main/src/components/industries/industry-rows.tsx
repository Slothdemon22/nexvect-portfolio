'use client';

/* The industries list, as large rows that come alive one at a time.

   When a row becomes active (pointer over it, keyboard focus on it, or on
   touch screens, the row in the middle of the viewport):
   - a surface is revealed from the side the cursor came in (clip-path, 350 ms, expo-out),
   - the name shifts 8px, the description turns to ink, the arrow launches once,
   - every other row dims to 0.55,
   - the icon acts out its industry, and 150 ms later a small scene opens under
     the text, the row growing by about 24px.
   On desktop a "View cold chain →" label follows the cursor on a spring, and
   steps aside over the arrow. Only the active row animates. With reduced
   motion an active row shows its final state at once.

   Timings: videos/industries/industries-timing-notes.md. */

import { motion, useMotionValue, useSpring } from 'framer-motion';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { DrawLine } from '@/components/motion/draw-line';
import { Reveal } from '@/components/motion/reveal';
import { ArrowRight, ArrowUpRight } from '@/components/ui/icons';
import { ms, spring, stagger } from '@/lib/motion';
import { useReducedMotionSafe } from '@/lib/use-reduced';
import { cn } from '@/lib/utils';
import { useRowClock } from './clock';
import { INDUSTRY_ICONS } from './icons';
import { INDUSTRY_SCENES } from './scenes';

export type IndustryRow = { href: string; title: string; line: string; glyph: keyof typeof INDUSTRY_ICONS; short: string };
type Side = 'left' | 'right';

const SCENE_DELAY = 0.15;
const closed = (side: Side) => (side === 'left' ? 'inset(0% 100% 0% 0%)' : 'inset(0% 0% 0% 100%)');

function Row({
  row,
  i,
  size,
  active,
  dimmed,
  reduced,
  onActivate,
  onDeactivate,
  registerRow,
}: {
  row: IndustryRow;
  i: number;
  size: 'lg' | 'md';
  active: boolean;
  dimmed: boolean;
  reduced: boolean;
  onActivate: (i: number, side: Side, how: 'pointer' | 'focus') => void;
  onDeactivate: (i: number, side: Side) => void;
  registerRow: (i: number, el: HTMLAnchorElement | null) => void;
}) {
  const surface = useRef<HTMLDivElement>(null);
  const side = useRef<Side>('left');
  const t = useRowClock(active, reduced);
  const sceneT = Math.max(0, t - SCENE_DELAY);
  const [launch, setLaunch] = useState(0);
  const Icon = INDUSTRY_ICONS[row.glyph];
  const Scene = INDUSTRY_SCENES[row.glyph];
  const wasActive = useRef(false);

  // The surface: revealed from the side the cursor came in, withdrawn toward the side it left.
  useEffect(() => {
    const el = surface.current;
    if (!el || wasActive.current === active) return;
    wasActive.current = active;
    const from = active ? closed(side.current) : getComputedStyle(el).clipPath;
    const to = active ? 'inset(0% 0% 0% 0%)' : closed(side.current);
    el.animate([{ clipPath: from }, { clipPath: to }], { duration: reduced ? 0 : 350, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'forwards' });
    if (active && !reduced) setLaunch((n) => n + 1);
  }, [active, reduced]);

  const sideOf = (e: React.PointerEvent<HTMLElement>): Side => {
    const r = e.currentTarget.getBoundingClientRect();
    return e.clientX < r.left + r.width / 2 ? 'left' : 'right';
  };

  return (
    <li className="relative transition-opacity duration-[var(--dur-base)] ease-[var(--ease-out-expo)]" style={{ opacity: dimmed ? 0.55 : 1 }}>
      <DrawLine self delay={0.08 + i * stagger.base} className="absolute inset-x-0 bottom-0 h-px bg-ink/20" />
      <Link
        ref={(el) => registerRow(i, el)}
        href={row.href}
        className="relative block"
        onPointerEnter={(e) => {
          if (e.pointerType !== 'mouse') return;
          side.current = sideOf(e);
          onActivate(i, side.current, 'pointer');
        }}
        onPointerLeave={(e) => {
          if (e.pointerType !== 'mouse') return;
          side.current = sideOf(e);
          onDeactivate(i, side.current);
        }}
        onFocus={(e) => {
          if (!e.currentTarget.matches(':focus-visible')) return;
          side.current = 'left';
          onActivate(i, 'left', 'focus');
        }}
        onBlur={() => onDeactivate(i, 'left')}
      >
        <div ref={surface} aria-hidden className="absolute inset-0 bg-sheet" style={{ clipPath: closed('left') }} />
        <div
          className={cn(
            'relative grid items-start gap-x-6 gap-y-3 transition-[padding] duration-[var(--dur-slow)] ease-[var(--ease-out-expo)] lg:grid-cols-10',
            size === 'lg' ? (active ? 'py-6 lg:py-[1.375rem]' : 'py-8 lg:py-11') : active ? 'py-4 lg:py-4' : 'py-6 lg:py-8'
          )}
        >
          <Reveal as="span" self delay={0.1 + i * stagger.base} className="block lg:col-span-4">
            <h3
              className={cn('display transition-transform duration-[var(--dur-base)] ease-[var(--ease-out-expo)]', size === 'lg' ? 'text-d3' : 'text-d4')}
              style={{ transform: active ? 'translateX(8px)' : undefined }}
            >
              {row.title}
            </h3>
          </Reveal>
          <div className="lg:col-span-4">
            <Reveal as="p" self delay={0.18 + i * stagger.base} className={cn('max-w-[46ch] transition-colors duration-[var(--dur-base)]', active ? 'text-ink' : 'text-mute')}>
              {row.line}
            </Reveal>
            {/* The scene strip opens under the text (grid rows 0fr to 1fr: the one height change, like an accordion). */}
            <div
              aria-hidden
              className="grid transition-[grid-template-rows,opacity] duration-[var(--dur-slow)] ease-[var(--ease-out-expo)]"
              style={{ gridTemplateRows: active ? '1fr' : '0fr', opacity: active ? 1 : 0, transitionDelay: active && !reduced ? `${SCENE_DELAY}s` : '0s' }}
            >
              <div className="overflow-hidden">
                <div className="pt-3">{active && <Scene t={sceneT} />}</div>
              </div>
            </div>
          </div>
          <Reveal as="span" self delay={0.26 + i * stagger.base} className="hidden items-center justify-end gap-6 pr-3 lg:col-span-2 lg:flex">
            <span className={cn('block transition-colors duration-[var(--dur-base)]', size === 'lg' ? 'size-16' : 'size-12', active ? 'text-signal-deep' : 'text-ink/25')}>
              <Icon t={t} active={active} />
            </span>
            <span data-arrow className="relative block overflow-hidden p-1">
              <ArrowUpRight key={launch} className={cn('size-6 transition-colors duration-[var(--dur-base)]', active ? 'text-ink' : 'text-ink/40', launch > 0 && 'arrow-launch')} />
            </span>
          </Reveal>
        </div>
      </Link>
    </li>
  );
}

export function IndustryRowList({ rows, size = 'lg' }: { rows: IndustryRow[]; size?: 'lg' | 'md' }) {
  const reduced = useReducedMotionSafe();
  const [active, setActive] = useState<number | null>(null);
  const how = useRef<'pointer' | 'focus' | 'touch' | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const rowEls = useRef<(HTMLAnchorElement | null)[]>([]);
  const registerRow = useCallback((i: number, el: HTMLAnchorElement | null) => {
    rowEls.current[i] = el;
  }, []);

  const onActivate = useCallback((i: number, _side: Side, h: 'pointer' | 'focus') => {
    how.current = h;
    setActive(i);
  }, []);
  const onDeactivate = useCallback((i: number) => {
    setActive((cur) => (cur === i ? null : cur));
  }, []);

  // Touch screens: the row in the middle of the viewport is the active one.
  useEffect(() => {
    if (!window.matchMedia('(hover: none)').matches) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const i = rowEls.current.indexOf(e.target as HTMLAnchorElement);
          if (e.isIntersecting) {
            how.current = 'touch';
            setActive(i);
          } else setActive((cur) => (cur === i && how.current === 'touch' ? null : cur));
        }
      },
      { rootMargin: '-42% 0px -42% 0px' }
    );
    rowEls.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [rows.length]);

  /* The cursor label: desktop pointers only, on a spring, hidden over the arrow. */
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: spring.ui.stiffness, damping: spring.ui.damping });
  const sy = useSpring(y, { stiffness: spring.ui.stiffness, damping: spring.ui.damping });
  const [overArrow, setOverArrow] = useState(false);
  const labelRef = useRef<HTMLDivElement>(null);
  const [finePointer, setFinePointer] = useState(false);
  useEffect(() => setFinePointer(window.matchMedia('(hover: hover) and (pointer: fine)').matches), []);
  const showLabel = finePointer && !reduced && active !== null && how.current === 'pointer' && !overArrow;

  return (
    <div
      ref={listRef}
      className="relative"
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse' || !listRef.current) return;
        const r = listRef.current.getBoundingClientRect();
        const first = active === null;
        // Keep the label inside the row it describes: it sits below-right of the
        // cursor and flips to the left near the row's right edge.
        const row = (e.target as Element).closest('li')?.getBoundingClientRect();
        const lw = labelRef.current?.offsetWidth ?? 140;
        const lh = labelRef.current?.offsetHeight ?? 30;
        const cx = e.clientX - r.left;
        const cy = e.clientY - r.top;
        let lx = cx + 18;
        let ly = cy + 18;
        if (row) {
          const left = row.left - r.left + 8;
          const right = row.right - r.left - 8;
          const top = row.top - r.top + 8;
          const bottom = row.bottom - r.top - 8;
          if (lx + lw > right) lx = cx - 18 - lw;
          lx = Math.min(Math.max(lx, left), right - lw);
          if (ly + lh > bottom) ly = cy - 18 - lh;
          ly = Math.min(Math.max(ly, top), bottom - lh);
        }
        x.set(lx);
        y.set(ly);
        if (first) {
          sx.jump(x.get());
          sy.jump(y.get());
        }
        setOverArrow(!!(e.target as Element).closest('[data-arrow]'));
      }}
    >
      <DrawLine self className="absolute inset-x-0 top-0 h-px bg-ink/20" />
      <ul>
        {rows.map((row, i) => (
          <Row
            key={row.href}
            row={row}
            i={i}
            size={size}
            active={active === i}
            dimmed={active !== null && active !== i}
            reduced={reduced}
            onActivate={onActivate}
            onDeactivate={onDeactivate}
            registerRow={registerRow}
          />
        ))}
      </ul>
      {finePointer && (
        <motion.div
          ref={labelRef}
          aria-hidden
          className="pointer-events-none absolute top-0 left-0 z-10 hidden items-center gap-1.5 rounded-md bg-ink px-2.5 py-1.5 text-[0.8125rem] font-medium whitespace-nowrap text-paper lg:flex"
          style={{ x: sx, y: sy }}
          initial={false}
          animate={{ opacity: showLabel ? 1 : 0, scale: showLabel ? 1 : 0.92 }}
          transition={{ duration: ms.fast / 1000 }}
        >
          View {active !== null ? rows[active].short : ''}
          <ArrowRight className="size-3.5" />
        </motion.div>
      )}
    </div>
  );
}

