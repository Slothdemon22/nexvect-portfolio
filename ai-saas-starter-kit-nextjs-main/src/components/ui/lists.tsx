import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Check } from './icons';

/** Ticked list. `divided` puts a hairline between rows, for longer lists that stand alone. */
export function CheckList({
  items,
  divided = false,
  columns = 1,
  onDark = false,
  className,
}: {
  items: readonly ReactNode[];
  divided?: boolean;
  /** Two columns on wide screens, for lists that have the full width to themselves. */
  columns?: 1 | 2;
  onDark?: boolean;
  className?: string;
}) {
  const rule = onDark ? 'border-white/20' : 'border-ink/20';
  return (
    <ul
      className={cn(
        divided ? cn('border-b', rule) : 'space-y-3',
        columns === 2 && 'grid gap-x-8 sm:grid-cols-2',
        columns === 2 && !divided && 'gap-y-3 space-y-0',
        className
      )}
    >
      {items.map((item, i) => (
        <li key={i} className={cn('flex gap-3', divided ? cn('border-t py-4', rule) : 'text-[0.9375rem]')}>
          <Check className={cn('shrink-0', divided ? 'mt-1' : 'mt-0.5', onDark ? 'text-signal' : 'text-signal-deep')} />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function BulletList({ items, className }: { items: readonly ReactNode[]; className?: string }) {
  return (
    <ul className={cn('space-y-4', className)}>
      {items.map((item, i) => (
        <li key={i} className="flex gap-3">
          <span aria-hidden className="mt-[0.7em] size-1.5 shrink-0 bg-ink" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

/** A side note that qualifies the content next to it. */
export function Callout({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  return (
    <aside className={cn('border-l-2 border-signal-deep pl-6', className)}>
      <h3 className="title">{title}</h3>
      <div className="mt-3 text-mute">{children}</div>
    </aside>
  );
}
