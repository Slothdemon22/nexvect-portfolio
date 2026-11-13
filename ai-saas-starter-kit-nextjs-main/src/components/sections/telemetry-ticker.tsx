import { cn } from '@/lib/utils';

const events: { text: string; alert?: boolean }[] = [
  { text: 'W-014  zone A  -58 dBm' },
  { text: 'A-207  rack 3  -64 dBm' },
  { text: 'E-03  38.2°C  high', alert: true },
  { text: 'GW-2  online' },
  { text: 'W-022  zone B  -61 dBm' },
  { text: 'SOP-114  step 4 verified' },
  { text: 'station B  queue building', alert: true },
  { text: 'A-112  dispatch  -71 dBm' },
  { text: 'zone B  clear' },
  { text: 'W-031  aisle 2  -66 dBm' },
  { text: 'E-01  21.4°C' },
  { text: 'GW-4  online' },
];

/** A running strip of simulated telemetry under the hero. Decorative: hidden from assistive tech. */
export default function TelemetryTicker() {
  return (
    <div aria-hidden className="relative overflow-hidden border-y border-white/10">
      <div className="marquee osd flex w-max py-4 text-white/65">
        {[...events, ...events].map((e, i) => (
          <span key={i} className="flex items-center gap-2.5 pr-12 whitespace-pre">
            <span className={cn('size-1.5', e.alert ? 'bg-alert' : 'bg-signal')} />
            <span className={e.alert ? 'text-alert' : undefined}>{e.text}</span>
          </span>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-40 bg-gradient-to-r from-hull to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-40 bg-gradient-to-l from-hull to-transparent" />
      <p className="osd absolute inset-y-0 left-0 flex items-center bg-hull pr-4 pl-[clamp(1.25rem,4vw,3.5rem)] text-white/40">
        simulated telemetry
      </p>
    </div>
  );
}
