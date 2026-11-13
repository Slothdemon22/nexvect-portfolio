import Link from 'next/link';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';
import { ArrowRight } from './icons';

/** Inline "go there" link: underlined label with an arrow that travels on hover. */
export function TextLink({
  className,
  children,
  onDark = false,
  ...props
}: ComponentProps<typeof Link> & { onDark?: boolean }) {
  return (
    <Link
      className={cn(
        'group/link inline-flex items-center gap-2.5 font-medium underline decoration-1 underline-offset-[6px] transition-colors',
        onDark ? 'decoration-white/40 hover:decoration-signal' : 'decoration-ink/40 hover:decoration-signal-deep',
        className
      )}
      {...props}
    >
      {children}
      <ArrowRight className="transition-transform duration-300 group-hover/link:translate-x-1" />
    </Link>
  );
}
