import ScenarioFeed from '@/components/feed/scenario-feed';
import { ButtonLink } from '@/components/ui/button';
import TelemetryTicker from './telemetry-ticker';

/**
 * The original hero, kept with its live scenes and tabs, on a light ground.
 * No glow, grid, tilt or pinging badge; the scenes themselves carry the motion.
 */
export default function Hero() {
  return (
    <section className="relative overflow-x-clip bg-sheet text-ink">
      <div className="shell grid items-center gap-x-6 gap-y-14 pt-32 pb-16 lg:min-h-[min(54rem,100svh)] lg:grid-cols-12 lg:pt-36 lg:pb-20">
        <div className="relative z-10 min-w-0 lg:col-span-5">
          <p className="mb-6 text-sm font-semibold text-signal">Omni Field by NexVect</p>

          <h1 className="display text-[clamp(2.25rem,8vw,3.25rem)] lg:text-[clamp(2.4rem,3.8vw,3.4rem)]">
            Every degree, every room, every minute. On one screen.
          </h1>

          <p className="mt-7 max-w-[44ch] text-lead text-mute">
            Environmental and temperature sensors report through gateways to one live view. Set a limit, and know the
            moment a reading crosses it.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <ButtonLink href="/contact">Book a demo</ButtonLink>
            <ButtonLink href="#how-it-works" variant="outline-ink">
              See how it works
            </ButtonLink>
          </div>
        </div>

        {/* Five views in the hero; flow analysis lives on the Workforce Monitoring page. */}
        <ScenarioFeed
          ids={['climate', 'tags', 'ppe', 'sop', 'zones']}
          autoplay
          stage
          className="lg:col-span-7 lg:pl-6"
        />
      </div>

      <TelemetryTicker />
    </section>
  );
}
