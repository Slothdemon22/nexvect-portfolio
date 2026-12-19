import Link from 'next/link';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';
import { ArrowRight } from './icons';

/**
 * Inline "go there" link. A faint rule sits under the label; on hover a strong
 * rule draws over it left to right and the arrow slides 4px (.link-host /
 * .link-line / .link-arrow in globals.css).
 */
export function TextLink({
  className,
  children,
  onDark = false,
  ...props
}: ComponentProps<typeof Link> & { onDark?: boolean }) {
  return (
    <Link
      className={cn(
        'link-host inline-flex items-center gap-2.5 font-medium',
        onDark ? '[--link-ink:var(--color-signal)] [--link-rule:rgb(255_255_255/0.4)]' : '[--link-rule:rgb(var(--ink-rgb)/0.4)]',
        className
      )}
      {...props}
    >
      <span className="link-line">{children}</span>
      <ArrowRight className="link-arrow" />
    </Link>
  );
}
