import OmniDemo from '@/components/omni/omni-demo';
import { ButtonLink } from '@/components/ui/button';

/**
 * Light, flat opening: the headline beside the real product. No glow, grid,
 * tilt, ticker or pinging badge. The only motion is the dashboard's own story.
 */
export default function Hero() {
  return (
    <section className="bg-white text-ink">
      <div className="shell grid items-start gap-x-10 gap-y-14 pt-32 pb-20 lg:min-h-[min(56rem,100svh)] lg:grid-cols-12 lg:pt-36 lg:pb-24">
        <div className="min-w-0 lg:col-span-5 lg:pt-20">
          <p className="mb-6 text-sm font-semibold text-signal">Omni Field by NexVect</p>

          <h1 className="display text-[clamp(2.25rem,8vw,3.25rem)] lg:text-[clamp(2.5rem,4vw,3.5rem)]">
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

        <OmniDemo className="min-w-0 lg:col-span-7" />
      </div>
    </section>
  );
}
