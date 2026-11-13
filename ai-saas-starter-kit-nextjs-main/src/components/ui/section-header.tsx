import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * The heading block that opens a section. One gap to the content below,
 * everywhere. Headings always get the full content width: never put a large
 * heading inside a narrow grid column, where it breaks into many short lines.
 */
export function SectionHeader({
  title,
  lead,
  action,
  size = 'd2',
  onDark = false,
  className,
}: {
  title: ReactNode;
  lead?: ReactNode;
  /** A link or button aligned to the right of the heading on wide screens. */
  action?: ReactNode;
  size?: 'd2' | 'd3';
  onDark?: boolean;
  className?: string;
}) {
  return (
    <div className={cn('mb-14 flex flex-wrap items-end justify-between gap-x-12 gap-y-6 lg:mb-20', className)}>
      <div className="max-w-[62rem]">
        <h2 className={cn('display', size === 'd2' ? 'text-d2' : 'text-d3')}>{title}</h2>
        {lead && <p className={cn('mt-6 max-w-[46rem] text-lead', onDark ? 'text-white/70' : 'text-mute')}>{lead}</p>}
      </div>
      {action}
    </div>
  );
}
