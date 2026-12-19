import Image from 'next/image';
import { LinkedIn } from '@/components/ui/icons';
import { founders } from '@/content/team';

/**
 * Founder portraits. The three source photos are different phone shots, so
 * they share one grade (greyscale, navy shadows, white dissolved into the
 * page) and return to full colour on hover or focus.
 */
export default function Founders() {
  return (
    <ul className="grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
      {founders.map((f) => (
        <li key={f.email} className="group">
          <div className="relative isolate aspect-[4/5] overflow-hidden bg-paper">
            <Image
              src={f.image}
              alt={`${f.name}, ${f.title} of Nexvect`}
              fill
              sizes="(min-width: 1024px) 28vw, (min-width: 640px) 45vw, 92vw"
              className="object-cover object-top mix-blend-multiply grayscale transition-[filter] duration-500 group-hover:grayscale-0 group-focus-within:grayscale-0"
            />
            <div aria-hidden className="absolute inset-0 bg-ink mix-blend-lighten transition-opacity duration-500 group-hover:opacity-0 group-focus-within:opacity-0" />
          </div>
          <div className="mt-5 flex items-start justify-between gap-4">
            <div>
              <h3 className="title">{f.name}</h3>
              <p className="mt-1 text-mute">{f.title}</p>
            </div>
            <a
              href={f.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${f.name} on LinkedIn`}
              className="mt-1 flex size-10 shrink-0 items-center justify-center border border-ink/25 transition-colors hover:border-ink hover:bg-ink hover:text-paper"
            >
              <LinkedIn />
            </a>
          </div>
          <p className="mt-4 max-w-[38ch] text-[0.9375rem] text-mute">{f.bio}</p>
          <a href={`mailto:${f.email}`} className="mt-4 inline-block text-[0.9375rem] font-medium underline decoration-ink/40 underline-offset-[6px] hover:decoration-signal-deep">
            {f.email}
          </a>
        </li>
      ))}
    </ul>
  );
}
