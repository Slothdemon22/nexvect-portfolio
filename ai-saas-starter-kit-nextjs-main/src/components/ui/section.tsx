import type { ReactNode } from 'react';
import { Eyebrow } from '@/components/motion/eyebrow';
import { RevealScope } from '@/components/motion/reveal';
import { cn } from '@/lib/utils';

const tones = {
  paper: 'bg-paper text-ink',
  sheet: 'bg-sheet text-ink',
  dark: 'bg-hull text-white',
} as const;

/**
 * Page section with a margin column: the section's name sits in the left
 * margin (sticky on desktop) and the content takes the remaining ten columns,
 * the way a title block sits beside an engineering drawing.
 *
 * The section is one reveal scope: when it comes into view its eyebrow draws,
 * then its header's heading, lead and actions follow in the same order and
 * timing as every other section (motion tokens: sectionTiming).
 */
export function Section({
  id,
  name,
  tone = 'paper',
  className,
  children,
}: {
  id?: string;
  name: string;
  tone?: keyof typeof tones;
  className?: string;
  children: ReactNode;
}) {
  const dark = tone === 'dark';
  return (
    <section id={id} className={cn(tones[tone], 'py-20 lg:py-32', className)}>
      <RevealScope className="shell grid gap-y-8 lg:grid-cols-12 lg:gap-x-6">
        <div className="lg:col-span-2">
          <Eyebrow
            className={cn('gap-3 font-medium lg:sticky lg:top-36', dark ? 'text-white/60' : 'text-mute')}
            lineClassName={cn('w-6', dark ? 'bg-white/40' : 'bg-ink/40')}
          >
            {name}
          </Eyebrow>
        </div>
        <div className="min-w-0 lg:col-span-10">{children}</div>
      </RevealScope>
    </section>
  );
}
