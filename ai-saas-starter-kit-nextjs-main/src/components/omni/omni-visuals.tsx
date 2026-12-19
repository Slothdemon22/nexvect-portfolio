import type { ProductVisual } from '@/content/platform';
import { cn } from '@/lib/utils';
import { Card, OmniPanel, Pill } from './omni-ui';

/**
 * One Omni Field panel per product, rebuilt from the app's own screens
 * (sensors table, asset monitoring cards, duties, alerts) with sample data.
 * Static on purpose: these explain what each product shows, nothing moves.
 */
export default function OmniVisual({ id, className }: { id: ProductVisual; className?: string }) {
  const View = views[id];
  return <View className={className} />;
}

const views: Record<ProductVisual, (p: { className?: string }) => React.ReactElement> = {
  climate: Sensors,
  livemap: Assets,
  heatmap: Stations,
  sop: Procedure,
  perimeter: Zones,
};

function Sensors({ className }: { className?: string }) {
  const rows = [
    { name: 'Cold room A', kind: 'Temperature sensor', value: '4.6 °C', limit: '2–8 °C', ok: true },
    { name: 'Cold room B', kind: 'Temperature sensor', value: '8.9 °C', limit: '2–8 °C', ok: false },
    { name: 'Freezer 1', kind: 'Temperature sensor', value: '−19.4 °C', limit: '≤ −15 °C', ok: true },
    { name: 'Pallet 2231, dock', kind: 'Environmental sensor', value: '6.8 °C', limit: '2–8 °C', ok: true },
    { name: 'Dispatch bay', kind: 'Environmental sensor', value: '14.2 °C', limit: '≤ 25 °C', ok: true },
  ];
  return (
    <OmniPanel title="Environmental sensors" meta="Riverside Cold Store · sample data" className={className}>
      <Card className="overflow-x-auto">
        <table className="w-full min-w-[30rem] text-left text-[0.75rem]">
          <thead>
            <tr className="border-b border-steel text-[0.625rem] tracking-[0.1em] text-mute uppercase">
              <th className="px-3 py-2 font-semibold">Asset</th>
              <th className="px-3 py-2 font-semibold">Sensor</th>
              <th className="px-3 py-2 text-right font-semibold">Reading</th>
              <th className="px-3 py-2 font-semibold">Safe range</th>
              <th className="px-3 py-2 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.name} className={cn('border-b border-steel last:border-0', !r.ok && 'bg-alert-soft/50')}>
                <td className="px-3 py-2 font-semibold">{r.name}</td>
                <td className="px-3 py-2 text-mute">{r.kind}</td>
                <td className={cn('px-3 py-2 text-right font-semibold tabular-nums', !r.ok && 'text-alert')}>{r.value}</td>
                <td className="px-3 py-2 text-mute tabular-nums">{r.limit}</td>
                <td className="px-3 py-2">
                  {r.ok ? <Pill tone="ok">In range</Pill> : <Pill tone="critical">Above limit</Pill>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
      <p className="mt-3 text-[0.75rem] text-mute">
        Cold room B has been above 8 °C for 4 min. The supervisor on duty has the alert.
      </p>
    </OmniPanel>
  );
}

function Assets({ className }: { className?: string }) {
  const items = [
    { name: 'Forklift F-02', kind: 'Forklift', now: 'Cold room A', moves: 3, usual: 'Receiving dock' },
    { name: 'Cold box 07', kind: 'Container', now: 'Dispatch bay', moves: 1, usual: 'Dispatch bay' },
  ];
  return (
    <OmniPanel title="Asset monitoring" meta="last hour" className={className}>
      <div className="grid gap-3 sm:grid-cols-2">
        {items.map((a) => (
          <Card key={a.name} className="p-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[0.8125rem] font-semibold">{a.name}</p>
                <p className="text-[0.6875rem] text-mute">{a.kind}</p>
              </div>
              <Pill tone="ok">Live</Pill>
            </div>
            <p className="mt-3 text-[0.8125rem] font-semibold">{a.now}</p>
            <p className="text-[0.6875rem] text-mute">Where it is now</p>
            <dl className="mt-2 divide-y divide-steel border-t border-steel text-[0.6875rem]">
              <div className="flex justify-between py-1.5">
                <dt className="text-mute">Room changes · last hour</dt>
                <dd className="font-semibold tabular-nums">{a.moves}</dd>
              </div>
              <div className="flex justify-between py-1.5">
                <dt className="text-mute">Usual room</dt>
                <dd className="font-semibold">{a.usual}</dd>
              </div>
            </dl>
          </Card>
        ))}
      </div>
    </OmniPanel>
  );
}

function Stations({ className }: { className?: string }) {
  const stations = [
    { name: 'Station A', busy: 82 },
    { name: 'Station B', busy: 34, note: 'Waiting on parts, 4 min' },
    { name: 'Station C', busy: 76 },
    { name: 'Station D', busy: 68 },
  ];
  return (
    <OmniPanel title="Line 2 · utilisation" meta="this shift" className={className}>
      <Card className="space-y-3 p-3">
        {stations.map((s) => (
          <div key={s.name}>
            <div className="flex justify-between text-[0.75rem]">
              <span className="font-semibold">{s.name}</span>
              <span className={cn('tabular-nums', s.note ? 'text-alert' : 'text-mute')}>
                {s.note ?? `${s.busy}% working`}
              </span>
            </div>
            <div className="mt-1 h-2 rounded-full bg-slate-100">
              <div className={cn('h-2 rounded-full', s.note ? 'bg-alert' : 'bg-hull')} style={{ width: `${s.busy}%` }} />
            </div>
          </div>
        ))}
      </Card>
    </OmniPanel>
  );
}

function Procedure({ className }: { className?: string }) {
  const steps = ['Scan part', 'Fit gasket', 'Torque bolts', 'Visual check', 'Apply label', 'Pack'];
  return (
    <OmniPanel title="Station B · gasket fit" meta="shift 2" className={className}>
      <Card className="divide-y divide-steel">
        {steps.map((s, i) => {
          const skipped = i === 4;
          return (
            <div key={s} className="flex items-center gap-3 px-3 py-1.5 text-[0.75rem]">
              <span
                className={cn(
                  'flex size-5 items-center justify-center rounded-full text-[0.625rem] font-semibold',
                  skipped ? 'bg-alert-soft text-alert' : 'bg-ok-soft text-ok'
                )}
              >
                {i + 1}
              </span>
              <span className="font-semibold">{s}</span>
              <span className="ml-auto">
                {skipped ? <Pill tone="critical">Skipped · clip saved</Pill> : <span className="text-mute">Verified</span>}
              </span>
            </div>
          );
        })}
      </Card>
    </OmniPanel>
  );
}

function Zones({ className }: { className?: string }) {
  const rows = [
    { title: 'Entry to zone B', who: 'Robot cell · camera 04', pill: <Pill tone="critical">Critical</Pill>, state: 'Security notified', time: '15:42' },
    { title: 'Gate 3 open after hours', who: 'Perimeter · camera 11', pill: <Pill tone="ok">Resolved</Pill>, state: 'Closed by S. Iqbal', time: '02:17' },
  ];
  return (
    <OmniPanel title="Active alerts" meta="restricted zones" className={className}>
      <Card className="divide-y divide-steel">
        {rows.map((r) => (
          <div key={r.title} className="flex items-start gap-3 px-3 py-2.5">
            <div className="min-w-0">
              <p className="truncate text-[0.8125rem] font-semibold">{r.title}</p>
              <p className="truncate text-[0.6875rem] text-mute">
                {r.who} · {r.state}
              </p>
            </div>
            <div className="ml-auto flex flex-col items-end gap-1">
              {r.pill}
              <span className="text-[0.625rem] text-mute tabular-nums">{r.time}</span>
            </div>
          </div>
        ))}
      </Card>
      <p className="mt-3 text-[0.75rem] text-mute">Zones are drawn once on the site map, then watched around the clock.</p>
    </OmniPanel>
  );
}
