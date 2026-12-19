import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * Small building blocks copied from the Omni Field app (Nexvect/MedicalTempNexvect,
 * MedicalFrontend), so the pictures on this site are the product's own UI, not a
 * drawing of a dashboard. Colours, radius and type follow the app's globals.css.
 */

/** The Omni Field mark: same geometry as the app's components/brand/omni-mark.tsx. */
export function OmniMark({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden className={cn('shrink-0', className)}>
      <rect width="64" height="64" rx="14" fill="#0c4a6e" />
      <circle cx="30" cy="34" r="14" fill="none" stroke="#fff" strokeWidth="5" />
      <circle cx="30" cy="34" r="5.5" fill="#38bdf8" />
      <path d="M39.64 14.23A22 22 0 0 1 49.77 24.36" fill="none" stroke="#38bdf8" strokeWidth="4.5" strokeLinecap="round" />
    </svg>
  );
}

const pillTones = {
  critical: 'bg-alert-soft text-alert',
  ok: 'bg-ok-soft text-ok',
  info: 'bg-signal-soft text-signal',
  muted: 'bg-slate-100 text-mute',
} as const;

export function Pill({ tone, children }: { tone: keyof typeof pillTones; children: ReactNode }) {
  return (
    <span className={cn('inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[0.6875rem] font-semibold', pillTones[tone])}>
      {children}
    </span>
  );
}

/** The small uppercase label the app puts over every card. */
export function Label({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn('text-[0.625rem] font-semibold tracking-[0.12em] text-mute uppercase', className)}>{children}</p>;
}

/** A card as the app draws it: white, a hairline border, 12px corners. */
export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('rounded-xl border border-steel bg-white', className)}>{children}</div>;
}

/**
 * A single Omni Field panel used beside product copy: a thin title bar with the
 * mark, then the panel's content. Flat, at true size, no tilt or glow.
 */
export function OmniPanel({ title, meta, children, className }: { title: string; meta?: string; children: ReactNode; className?: string }) {
  return (
    <figure
      className={cn(
        'overflow-hidden rounded-xl border border-steel bg-paper font-sans text-ink shadow-[0_1px_2px_rgba(15,23,42,0.05),0_16px_40px_-24px_rgba(15,23,42,0.25)]',
        className
      )}
    >
      <div className="flex items-center gap-2.5 border-b border-steel bg-white px-4 py-2.5">
        <OmniMark size={18} />
        <span className="text-[0.8125rem] font-semibold">{title}</span>
        {meta && <span className="ml-auto truncate text-[0.75rem] text-mute">{meta}</span>}
      </div>
      <div className="p-4">{children}</div>
    </figure>
  );
}
