import { LineReveal } from '@/components/motion/line-reveal';
import { Reveal } from '@/components/motion/reveal';
import TwinHero from '@/components/twin/twin-hero';
import { ButtonLink } from '@/components/ui/button';
import { loadTiming as L } from '@/lib/motion';
import TelemetryTicker from './telemetry-ticker';

/**
 * The hero. On load the copy plays first (label, headline lines, paragraph,
 * buttons), the digital twin boots right after, then the readings strip
 * slides in: everything is interactive by 1.4 s (motion tokens: loadTiming).
 */
export default function Hero() {
  return (
    <section className="relative overflow-x-clip bg-sheet text-ink">
      <div className="shell grid items-center gap-x-6 gap-y-20 lg:gap-y-14 pt-32 pb-16 lg:min-h-[min(54rem,100svh)] lg:grid-cols-12 lg:pt-36 lg:pb-20">
        <div className="relative z-10 min-w-0 lg:col-span-5">
          <Reveal as="p" self delay={L.eyebrow} className="mb-6 text-sm font-semibold text-signal">
            Omni Field by NexVect
          </Reveal>

          <LineReveal as="h1" self delay={L.heading} className="display [font-stretch:125%] text-[clamp(2.25rem,8vw,3.25rem)] lg:text-[clamp(2.4rem,3.8vw,3.4rem)]">
            Every degree, every room, every minute. On one screen.
          </LineReveal>

          <Reveal as="p" self delay={L.lead} className="mt-7 max-w-[44ch] text-lead text-mute">
            Environmental and temperature sensors report through gateways to one live view. Set a limit, and know the
            moment a reading crosses it.
          </Reveal>
          <Reveal self delay={L.actions} stagger="tight" className="mt-9 flex flex-wrap gap-3">
            <ButtonLink href="/contact">Book a demo</ButtonLink>
            <ButtonLink href="#how-it-works" variant="outline-ink">
              See how it works
            </ButtonLink>
          </Reveal>
        </div>

        {/* One digital twin of a facility, five chapters; flow analysis lives on the Workforce Monitoring page. */}
        <Reveal self delay={L.stage} distance="card" className="min-w-0 lg:col-span-7 lg:pl-6">
          <TwinHero />
        </Reveal>
      </div>

      <TelemetryTicker />
    </section>
  );
}
