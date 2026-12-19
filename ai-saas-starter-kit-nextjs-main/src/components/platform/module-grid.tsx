'use client';

/* The four module cards. Each card has its own clock: it plays its sequence
   once when about 40% is in view (the cards start 120 ms apart), then idles.
   Hover lifts the card, darkens its border, slides the arrow and replays the
   sequence faster. The visual leads; the title and line follow it in. */

import Link from 'next/link';
import { useRef } from 'react';
import { modules, type PlatformItem } from '@/content/platform';
import { ArrowRight } from '@/components/ui/icons';
import { cn } from '@/lib/utils';
import { seg, useCardClock } from './use-card-clock';
import { HEATMAP_DURATION, Heatmap, LIVEMAP_DURATION, LiveMap, Perimeter, PERIMETER_DURATION, SOP_DURATION, SopRun } from './module-visuals';

const SPEC = {
  livemap: { osd: 'Live map · all tags', duration: LIVEMAP_DURATION },
  heatmap: { osd: 'Floor · line 2 · last 60 min', duration: HEATMAP_DURATION },
  sop: { osd: 'Compliance · run record', duration: SOP_DURATION },
  perimeter: { osd: 'Site perimeter', duration: PERIMETER_DURATION },
} as const;

function ModuleCard({ m, i }: { m: PlatformItem; i: number }) {
  const ref = useRef<HTMLLIElement>(null);
  const spec = SPEC[m.visual as keyof typeof SPEC];
  const clock = useCardClock(ref, spec.duration, { delay: i * 0.12 });
  const { seq, idle, hovered, reduced, started } = clock;
  const text = reduced ? 1 : seg(seq, 0.35, 0.85);
  const visual =
    m.visual === 'livemap' ? (
      <LiveMap seq={seq} idle={idle} hovered={hovered} />
    ) : m.visual === 'heatmap' ? (
      <Heatmap seq={seq} idle={idle} />
    ) : m.visual === 'sop' ? (
      <SopRun seq={seq} idle={idle} />
    ) : (
      <Perimeter seq={seq} idle={idle} reduced={reduced} />
    );
  return (
    <li
      ref={ref}
      {...clock.bind}
      className={cn('group/card flex flex-col transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]', started ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0')}
      style={{ transitionDelay: started ? `${i * 120}ms` : undefined }}
    >
      <figure className="overflow-hidden rounded-lg border border-steel bg-sheet transition-[transform,border-color,box-shadow] duration-300 group-hover/card:-translate-y-0.5 group-hover/card:border-ink group-hover/card:shadow-[0_14px_30px_-20px_rgba(15,22,35,0.35)]">
        <figcaption className="flex items-center gap-2 border-b border-steel px-3.5 py-2.5 text-[0.75rem] font-semibold text-ink">
          <span className="size-1.5 shrink-0 rounded-full bg-signal" aria-hidden />
          <span className="truncate">{spec.osd}</span>
        </figcaption>
        <div aria-hidden>{visual}</div>
      </figure>
      <div style={{ opacity: text, transform: `translateY(${(1 - text) * 8}px)` }}>
        <h3 className="title mt-6">{m.name}</h3>
        <p className="mt-3 text-mute">{m.line}</p>
      </div>
      <Link href={`/platform/${m.slug}`} className="mt-5 inline-flex items-center gap-2.5 self-start font-medium underline decoration-ink/40 decoration-1 underline-offset-[6px] transition-colors hover:decoration-signal-deep" style={{ opacity: text }}>
        Explore module
        <ArrowRight className="transition-transform duration-300 group-hover/card:translate-x-1" />
      </Link>
    </li>
  );
}

export default function ModuleGrid({ items = modules }: { items?: PlatformItem[] }) {
  return (
    <ul className={cn('grid gap-x-6 gap-y-14 md:grid-cols-2', items.length % 2 === 1 && 'lg:grid-cols-3')}>
      {items.map((m, i) => (
        <ModuleCard key={m.slug} m={m} i={i} />
      ))}
    </ul>
  );
}
