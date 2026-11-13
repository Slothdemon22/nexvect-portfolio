import type { IndustryGlyph } from '@/content/industries';
import type { ServiceGlyph } from '@/content/services';
import { cn } from '@/lib/utils';

export type GlyphId = ServiceGlyph | IndustryGlyph;

/** Line pictograms for services and industries. */
export function Glyph({ id, className }: { id: GlyphId; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cn('size-16', className)} aria-hidden fill="none" stroke="currentColor" strokeWidth={1.5}>
      {id === 'vision' && (
        <>
          <path d="M6 18V6h12M46 6h12v12M58 46v12H46M18 58H6V46" strokeWidth={2.5} />
          <rect x="20" y="22" width="24" height="20" />
          <circle cx="32" cy="32" r="4" />
        </>
      )}
      {id === 'iot' && (
        <>
          <circle cx="32" cy="32" r="6" />
          <circle cx="10" cy="12" r="4" />
          <circle cx="54" cy="12" r="4" />
          <circle cx="10" cy="52" r="4" />
          <circle cx="54" cy="52" r="4" />
          <path d="M13 15l14 13M51 15L37 28M13 49l14-13M51 49L37 36" />
        </>
      )}
      {id === 'cloud' && (
        <>
          <path d="M18 40a10 10 0 0 1 1-20 14 14 0 0 1 27 3 9 9 0 0 1 0 17Z" />
          <path d="M22 50h20M26 58h12M32 40v18" />
        </>
      )}
      {id === 'security' && (
        <>
          <path d="M32 6l20 8v16c0 13-8 22-20 28C20 52 12 43 12 30V14Z" />
          <path d="M23 31l6 6 12-13" strokeWidth={2.5} />
        </>
      )}
      {id === 'factory' && (
        <>
          <path d="M6 56V30l16 10V30l16 10V30l16 10v16Z" />
          <path d="M46 34V8h8v30M6 56h52M16 48h6M30 48h6M44 48h6" />
        </>
      )}
      {id === 'warehouse' && (
        <>
          <path d="M6 56V24L32 8l26 16v32" />
          <path d="M16 56V34h32v22M16 42h32M16 50h32M26 34v22M38 34v22" />
        </>
      )}
      {id === 'cold' && (
        <>
          <path d="M32 6v52M9.5 19l45 26M9.5 45l45-26" />
          <path d="M25 10l7 7 7-7M25 54l7-7 7 7M10 28l10-2-3-10M54 36l-10 2 3 10M10 36l10 2-3 10M54 28l-10-2 3-10" />
        </>
      )}
    </svg>
  );
}
