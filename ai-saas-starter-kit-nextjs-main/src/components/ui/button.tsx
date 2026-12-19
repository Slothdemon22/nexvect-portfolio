import Link from 'next/link';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

const variants = {
  /** Primary action. Works on dark and light grounds. */
  signal: 'bg-signal text-on-signal hover:bg-signal-deep',
  ink: 'bg-ink text-paper hover:bg-signal',
  /** Primary action on the petrol band. */
  light: 'bg-white text-hull hover:bg-signal-soft',
  'outline-light': 'border border-white/30 text-white hover:border-white hover:bg-white/5',
  'outline-ink': 'border border-ink/30 text-ink hover:border-ink hover:bg-ink/5',
} as const;

export const buttonClass = (variant: keyof typeof variants = 'signal', className?: string) =>
  cn(
    'inline-flex h-12 items-center justify-center gap-2.5 rounded-md px-6 text-[0.9375rem] font-medium whitespace-nowrap transition-colors duration-200',
    variants[variant],
    className
  );

type Props = ComponentProps<typeof Link> & { variant?: keyof typeof variants };

export function ButtonLink({ variant = 'signal', className, ...props }: Props) {
  return <Link className={buttonClass(variant, className)} {...props} />;
}
