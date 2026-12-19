import Link from 'next/link';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

const variants = {
  /** Primary action. Works on dark and light grounds. Motion for every variant (hover, press, sweep) is the .btn class in globals.css. */
  signal: 'bg-signal text-on-signal hover:bg-signal-deep',
  ink: 'bg-ink text-paper hover:bg-signal',
  /** Primary action on the petrol band. */
  light: 'bg-white text-hull hover:bg-signal-soft',
  'outline-light': 'btn-sweep border border-white/30 text-white hover:border-white [--sweep:rgb(255_255_255/0.08)]',
  'outline-ink': 'btn-sweep border border-ink/30 text-ink hover:border-ink',
} as const;

export const buttonClass = (variant: keyof typeof variants = 'signal', className?: string) =>
  cn(
    'btn inline-flex h-12 items-center justify-center gap-2.5 rounded-md px-6 text-[0.9375rem] font-medium whitespace-nowrap',
    variants[variant],
    className
  );

type Props = ComponentProps<typeof Link> & { variant?: keyof typeof variants };

export function ButtonLink({ variant = 'signal', className, ...props }: Props) {
  return <Link className={buttonClass(variant, className)} {...props} />;
}
