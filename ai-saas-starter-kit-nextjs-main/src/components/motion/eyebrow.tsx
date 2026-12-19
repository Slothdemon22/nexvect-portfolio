'use client';

import { useRef, type CSSProperties, type ElementType, type ReactNode } from 'react';
import { sectionTiming } from '@/lib/motion';
import { cn } from '@/lib/utils';
import { useShown } from './use-shown';

/**
 * The small label that names a section ("Platform", "How it works"): its
 * short leading line draws left to right, then the words fade in.
 */
export function Eyebrow({
  as: Tag = 'p',
  delay = sectionTiming.eyebrowLine,
  self = false,
  className,
  lineClassName = 'bg-signal',
  children,
}: {
  as?: ElementType;
  delay?: number;
  self?: boolean;
  className?: string;
  lineClassName?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const shown = useShown(ref, { self, amount: 0.8 });
  return (
    <Tag
      ref={ref}
      className={cn('flex items-center gap-2.5 text-sm font-medium text-signal', className)}
      style={{ '--d': `${delay}s` } as CSSProperties}
      data-shown={shown || undefined}
    >
      <span aria-hidden className={cn('eb-line h-px w-5 shrink-0', lineClassName)} />
      <span className="eb-label">{children}</span>
    </Tag>
  );
}
