import Link from 'next/link';
import { DrawLine } from '@/components/motion/draw-line';
import { Reveal } from '@/components/motion/reveal';
import { cn } from '@/lib/utils';
import { Glyph, type GlyphId } from './glyph';
import { ArrowUpRight } from './icons';

export type LinkRow = { href: string; title: string; line: string; glyph?: GlyphId };

/** A list of destinations as large type rows. Each row is one link. */
export function LinkRows({ rows, size = 'lg' }: { rows: LinkRow[]; size?: 'lg' | 'md' }) {
  return (
    <div className="relative">
      <DrawLine self className="absolute inset-x-0 top-0 h-px bg-ink/20" />
      <Reveal as="ul" self stagger="base">
      {rows.map((row) => (
        <li key={row.href} className="relative">
          <DrawLine self delay={0.08} className="absolute inset-x-0 bottom-0 h-px bg-ink/20" />
          <Link
            href={row.href}
            className={cn(
              'group grid items-center gap-x-6 gap-y-3 transition-colors hover:bg-sheet lg:grid-cols-10',
              size === 'lg' ? 'py-8 lg:py-11' : 'py-6 lg:py-8'
            )}
          >
            <h3
              className={cn(
                'display transition-transform duration-300 ease-out group-hover:translate-x-3 lg:col-span-4',
                size === 'lg' ? 'text-d3' : 'text-d4'
              )}
            >
              {row.title}
            </h3>
            <p className="max-w-[46ch] text-mute lg:col-span-4">{row.line}</p>
            <span className="hidden items-center justify-end gap-6 pr-3 lg:col-span-2 lg:flex">
              {row.glyph && (
                <Glyph
                  id={row.glyph}
                  className={cn(
                    'text-ink/25 transition-colors duration-300 group-hover:text-signal-deep',
                    size === 'md' && 'size-12'
                  )}
                />
              )}
              <ArrowUpRight className="size-6 text-ink/40 transition-all duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-ink" />
            </span>
          </Link>
        </li>
      ))}
      </Reveal>
    </div>
  );
}
