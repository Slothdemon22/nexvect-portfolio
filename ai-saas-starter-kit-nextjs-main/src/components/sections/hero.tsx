import ScenarioFeed from '@/components/feed/scenario-feed';
import { ButtonLink } from '@/components/ui/button';
import TelemetryTicker from './telemetry-ticker';

const lines = ['Every degree,', 'every room,', 'every minute.', 'On one screen.'];

export default function Hero() {
  return (
    <section className="grid-lines relative overflow-x-clip bg-hull text-white">
      <div className="shell grid items-center gap-x-6 gap-y-14 pt-32 pb-16 lg:min-h-[min(54rem,100svh)] lg:grid-cols-12 lg:pt-36 lg:pb-20">
        <div className="relative z-10 min-w-0 lg:col-span-5">
          <p className="hero-fade mb-7 inline-flex items-center gap-2.5 border border-white/15 bg-white/[0.04] py-1.5 pr-3.5 pl-3 text-sm text-white/75">
            <span aria-hidden className="relative flex size-2">
              <span className="absolute inset-0 animate-ping rounded-full bg-signal opacity-70 motion-reduce:hidden" />
              <span className="relative size-2 rounded-full bg-signal" />
            </span>
            Environmental and temperature monitoring, live
          </p>

          {/* Four fixed lines, sized so the longest always fits the column. Each rises into place on load. */}
          <h1 className="display text-[clamp(2rem,10vw,3.25rem)] whitespace-nowrap lg:text-[clamp(2.25rem,4vw,3.5rem)]">
            {lines.map((line, i) => (
              <span key={line} className="-mb-[0.14em] block overflow-hidden pb-[0.14em]">
                <span className="hero-line block" style={{ animationDelay: `${0.08 + i * 0.09}s` }}>
                  {line}
                </span>
              </span>
            ))}
          </h1>

          <p className="hero-fade mt-7 max-w-[44ch] text-lead text-white/70" style={{ animationDelay: '0.5s' }}>
            Environmental and temperature sensors report through gateways to one live view. Set a limit, and know
            the moment a reading crosses it.
          </p>
          <div className="hero-fade mt-9 flex flex-wrap gap-3" style={{ animationDelay: '0.62s' }}>
            <ButtonLink href="/contact">Book a demo</ButtonLink>
            <ButtonLink href="#how-it-works" variant="outline-light">
              See how it works
            </ButtonLink>
          </div>
        </div>

        {/* Five views in the hero; flow analysis lives on the Workforce Monitoring page. */}
        <ScenarioFeed
          ids={['climate', 'tags', 'ppe', 'sop', 'zones']}
          autoplay
          boot
          stage
          className="lg:col-span-7 lg:pl-6"
        />
      </div>

      <TelemetryTicker />
    </section>
  );
}
