import type { ReactNode } from 'react';
import { DrawLine } from '@/components/motion/draw-line';
import { Reveal } from '@/components/motion/reveal';
import { cn } from '@/lib/utils';

export type ColumnItem = {
  title: ReactNode;
  body?: ReactNode;
  /** Small right-aligned note beside the step label, e.g. a duration. */
  meta?: string;
  /** Extra content under the body, e.g. a list of links. */
  extra?: ReactNode;
};

const columnClass = {
  2: 'sm:grid-cols-2',
  3: 'lg:grid-cols-3',
  4: 'sm:grid-cols-2 xl:grid-cols-4',
} as const;

/**
 * A ruled ledger of two to four columns. Used for every "few things side by
 * side" block on the site: outputs, tag types, principles, engagement steps.
 * With `steps`, each cell is numbered and the grid is an ordered list.
 * Motion: the cells reveal with the base stagger, left to right then down,
 * and each cell's top rule draws in.
 */
export function ColumnGrid({
  items,
  columns = 3,
  steps = false,
  size = 'md',
  onDark = false,
  className,
}: {
  items: readonly ColumnItem[];
  columns?: 2 | 3 | 4;
  steps?: boolean;
  /** `sm` is for quiet supporting strips, where the titles should not shout. */
  size?: 'md' | 'sm';
  onDark?: boolean;
  className?: string;
}) {
  const List = steps ? 'ol' : 'ul';
  return (
    <Reveal as={List} self stagger="base" className={cn('grid gap-x-8', columnClass[columns], className)}>
      {items.map((item, i) => (
        <li key={i} className="relative pt-6 pb-10">
          <DrawLine self delay={0.05} className={cn('absolute inset-x-0 top-0 h-px', onDark ? 'bg-white/20' : 'bg-ink/20')} />
          {(steps || item.meta) && (
            <p className={cn('mb-5 flex items-baseline justify-between gap-4 text-sm', onDark ? 'text-white/55' : 'text-mute')}>
              {steps && <span className="tabular-nums">Step {i + 1}</span>}
              {item.meta && <span>{item.meta}</span>}
            </p>
          )}
          <h3 className={size === 'sm' ? 'text-[1.0625rem] leading-snug font-semibold' : 'title'}>{item.title}</h3>
          {item.body && (
            <p className={cn(size === 'sm' ? 'mt-2 text-[0.9375rem]' : 'mt-3', onDark ? 'text-white/70' : 'text-mute')}>
              {item.body}
            </p>
          )}
          {item.extra && <div className="mt-5">{item.extra}</div>}
        </li>
      ))}
    </Reveal>
  );
}
