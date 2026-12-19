import { cn } from '@/lib/utils';

const events: { text: string; alert?: boolean }[] = [
  { text: 'T-01  cold room 1  3.8°C' },
  { text: 'E-03  dry store  21.4°C  -63 dBm' },
  { text: 'T-05  chiller 2  9.1°C  above limit', alert: true },
  { text: 'GW-2  online' },
  { text: 'E-04  pallet, dock  14.6°C  -61 dBm' },
  { text: 'T-02  freezer  -18.4°C' },
  { text: 'E-06  loading bay  17.9°C  -70 dBm' },
  { text: 'T-01  door open 9 s', alert: true },
  { text: 'W-014  zone A  -58 dBm' },
  { text: 'A-207  rack 3  -64 dBm' },
  { text: 'GW-3  online' },
  { text: 'SOP-114  step 4 verified' },
];

/** A running strip of simulated telemetry under the hero. Decorative: hidden from assistive tech. */
export default function TelemetryTicker() {
  return (
    <div aria-hidden className="relative overflow-hidden border-y border-steel bg-paper">
      <div className="marquee osd flex w-max py-3.5 text-mute">
        {[...events, ...events].map((e, i) => (
          <span key={i} className="flex items-center gap-2.5 pr-12 whitespace-pre">
            <span className={cn('size-1.5 rounded-full', e.alert ? 'bg-alert' : 'bg-signal')} />
            <span className={e.alert ? 'text-alert' : undefined}>{e.text}</span>
          </span>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-40 bg-gradient-to-r from-paper to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-40 bg-gradient-to-l from-paper to-transparent" />
      <p className="osd absolute inset-y-0 left-0 flex items-center bg-paper pr-4 pl-[clamp(1.25rem,4vw,3.5rem)] text-mute">
        sample readings
      </p>
    </div>
  );
}
