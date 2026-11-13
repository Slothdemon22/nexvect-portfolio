import Image from 'next/image';
import { certifications, customers, quotes } from '@/content/proof';
import { cn } from '@/lib/utils';

/**
 * Proof components. Each renders nothing until src/content/proof.ts has real
 * entries, so they can sit in the page layouts from day one.
 */

export function LogoBar({ className }: { className?: string }) {
  if (customers.length === 0) return null;
  return (
    <div className={cn('border-t border-white/10', className)}>
      <div className="shell py-10">
        <p className="text-sm text-white/55">Trusted by teams at</p>
        <ul className="mt-6 flex flex-wrap items-center gap-x-12 gap-y-6">
          {customers.map((c) => (
            <li key={c.name} className="text-lg font-semibold text-white/80">
              {c.logo ? <Image src={c.logo} alt={c.name} width={140} height={40} className="h-8 w-auto opacity-80" /> : c.name}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function QuoteBlock({ className }: { className?: string }) {
  const quote = quotes[0];
  if (!quote) return null;
  return (
    <figure className={cn('border-l-2 border-signal-deep pl-6', className)}>
      <blockquote className="display text-d4">{quote.text}</blockquote>
      <figcaption className="mt-5 text-mute">
        {quote.name}, {quote.role}, {quote.company}
      </figcaption>
    </figure>
  );
}

export function CertificationRow({ className }: { className?: string }) {
  if (certifications.length === 0) return null;
  return (
    <ul className={cn('flex flex-wrap gap-3', className)}>
      {certifications.map((c) => (
        <li key={c.name} className="border border-ink/25 px-4 py-2.5 text-[0.9375rem] font-medium">
          {c.name}
          {c.detail && <span className="ml-2 font-normal text-mute">{c.detail}</span>}
        </li>
      ))}
    </ul>
  );
}

export function SpecTable({ specs, className }: { specs?: readonly { label: string; value: string }[]; className?: string }) {
  if (!specs || specs.length === 0) return null;
  return (
    <dl className={cn('border-t border-ink/20', className)}>
      {specs.map((s) => (
        <div key={s.label} className="grid gap-x-6 border-b border-ink/20 py-4 sm:grid-cols-10">
          <dt className="text-mute sm:col-span-4">{s.label}</dt>
          <dd className="font-medium sm:col-span-6">{s.value}</dd>
        </div>
      ))}
    </dl>
  );
}
