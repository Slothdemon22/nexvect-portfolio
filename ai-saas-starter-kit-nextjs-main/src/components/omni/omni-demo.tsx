'use client';

import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { Card, Label, OmniMark, Pill } from './omni-ui';

/**
 * The hero: the Omni Field dashboard, rebuilt from the real app and played
 * through one story. A cold room drifts above its 8 °C limit, the alert goes
 * out, someone acknowledges it, the room recovers and the record keeps it.
 *
 * Everything here is sample data. Only state changes move: the reading, the
 * marker, the banner and the alert row. With reduced motion the dashboard
 * holds still on the moment the alert arrives.
 */

const LOOP = 18_000;
const T = { rise: 2_000, near: 6_500, hold: 8_000, ack: 11_000, recovered: 14_000 };
const ALERT_AT = '14:06';
const STILL_AT = 9_200;

const ease = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));
const lerp = (a: number, b: number, x: number) => a + (b - a) * ease(x);

/** Cold room A's reading at a moment in the loop. */
function tempAt(t: number) {
  const tt = ((t % LOOP) + LOOP) % LOOP;
  const wobble = Math.sin(tt / 610) * 0.08 + Math.sin(tt / 1730) * 0.05;
  if (tt < T.rise) return 4.6 + wobble;
  if (tt < T.near) return lerp(4.6, 7.8, (tt - T.rise) / (T.near - T.rise)) + wobble;
  if (tt < T.hold) return lerp(7.8, 8.4, (tt - T.near) / (T.hold - T.near)) + wobble * 0.5;
  if (tt < T.ack) return 8.4 + wobble * 0.5;
  if (tt < T.recovered) return lerp(8.4, 5.0, (tt - T.ack) / (T.recovered - T.ack)) + wobble;
  return lerp(5.0, 4.6, (tt - T.recovered) / (LOOP - T.recovered)) + wobble;
}

function useLoopClock() {
  const [t, setT] = useState(STILL_AT);
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    const start = performance.now();
    const id = window.setInterval(() => setT((performance.now() - start) % LOOP), 120);
    setT(0);
    return () => window.clearInterval(id);
  }, []);
  return t;
}

const nav = ['Dashboard', 'Sites', 'Assets', 'Sensors', 'Gateways', 'Alerts', 'Reports'];

export default function OmniDemo({ className }: { className?: string }) {
  const t = useLoopClock();
  const temp = tempAt(t);
  const over = temp > 8;
  const alertRaised = t >= T.hold;
  const acknowledged = t >= T.ack;
  const resolved = t >= T.recovered;
  const bannerOn = alertRaised && !resolved;
  const position = ((Math.min(8, Math.max(2, temp)) - 2) / 6) * 100;

  return (
    <div className={cn('relative', className)}>
      <p className="sr-only">
        A short loop of the Omni Field dashboard with sample data: Cold room A rises above its 8 °C limit, an alert goes
        out, it is acknowledged, and the room comes back into range.
      </p>

      <div
        aria-hidden
        className="overflow-hidden rounded-xl border border-steel bg-paper font-sans text-ink shadow-[0_1px_2px_rgba(15,23,42,0.05),0_24px_60px_-28px_rgba(15,23,42,0.3)]"
      >
        <div className="grid sm:grid-cols-[9.5rem_1fr]">
          {/* Sidebar, as in the app */}
          <div className="hidden bg-hull p-3 text-white sm:block">
            <div className="flex items-center gap-2 border-b border-white/10 pb-3">
              <OmniMark size={26} className="rounded-md ring-1 ring-white/15" />
              <div className="leading-tight">
                <p className="text-[0.5625rem] font-semibold tracking-[0.18em] text-white/60">NEXVECT</p>
                <p className="text-[0.8125rem] font-semibold">Omni Field</p>
              </div>
            </div>
            <ul className="mt-3 space-y-0.5 text-[0.75rem]">
              {nav.map((item, i) => (
                <li
                  key={item}
                  className={cn('rounded-md px-2.5 py-1.5', i === 0 ? 'bg-white/12 font-semibold text-white' : 'text-white/70')}
                >
                  {item}
                  {item === 'Alerts' && bannerOn && (
                    <span className="ml-1.5 inline-block size-1.5 rounded-full bg-[#f97066] align-middle" />
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div className="min-w-0">
            {/* The app's alert banner */}
            <div
              className={cn(
                'grid transition-[grid-template-rows] duration-500 ease-out',
                bannerOn ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
              )}
            >
              <div className="overflow-hidden">
                <div className="flex items-center gap-2 border-b border-alert/15 bg-alert-soft px-4 py-2 text-[0.75rem]">
                  <svg viewBox="0 0 16 16" className="size-3.5 shrink-0 text-alert" aria-hidden>
                    <path d="M8 1.5 15 14H1L8 1.5Z" fill="currentColor" />
                    <path d="M8 6v3.5M8 11.4v.1" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                  <span className="font-semibold whitespace-nowrap">1 active alert, critical</span>
                  <span className="hidden truncate text-mute sm:inline">· Latest: Cold room A above 8.0 °C</span>
                  <span className="ml-auto shrink-0 font-semibold text-alert">View alerts</span>
                </div>
              </div>
            </div>

            <div className="space-y-3 p-4">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-[1.0625rem] font-bold tracking-tight">Omni Field dashboard</p>
                <Pill tone="info">API connected</Pill>
                <p className="w-full text-[0.75rem] text-mute">Riverside Cold Store · sample data</p>
              </div>

              {/* Corridor card, as ColdChainBand draws it */}
              <Card className="p-4">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <Label>Cold room A</Label>
                    <p className={cn('mt-1 text-[1.5rem] font-semibold tracking-tight tabular-nums', over && 'text-alert')}>
                      {temp.toFixed(1)}
                      <span className={cn('text-base', over ? 'text-alert' : 'text-mute')}>°C</span>
                    </p>
                    <p className="text-[0.6875rem] text-mute">
                      {over ? 'Outside the corridor · ' : ''}temperature sensor, wall by the door
                    </p>
                  </div>
                  <dl className="flex gap-5 text-[0.6875rem]">
                    <div>
                      <dt className="text-mute">Minimum</dt>
                      <dd className="font-semibold tabular-nums">2°C</dd>
                    </div>
                    <div>
                      <dt className="text-mute">Maximum</dt>
                      <dd className="font-semibold tabular-nums">8°C</dd>
                    </div>
                  </dl>
                </div>
                <div className="relative mt-4 h-2.5 rounded-full bg-slate-100">
                  <div
                    className="absolute inset-0 rounded-full"
                    style={{ background: 'linear-gradient(90deg, #c7d7e3 0%, #0c4a6e 50%, #c7d7e3 100%)' }}
                  />
                  <div
                    className={cn(
                      'absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow transition-colors',
                      over ? 'bg-alert' : 'bg-signal'
                    )}
                    style={{ left: `${position}%` }}
                  />
                </div>
                <div className="mt-1.5 flex justify-between text-[0.625rem] text-mute">
                  <span>2°C</span>
                  <span>8°C</span>
                </div>
              </Card>

              <div className="grid grid-cols-3 gap-3">
                <Stat label="Sensors online" value="6/6" note="All reporting" />
                <Stat
                  label="Active excursions"
                  value={over ? '1' : '0'}
                  note={over ? 'Cold room A' : 'None open'}
                  alert={over}
                />
                <Stat label="Gateways online" value="2/2" note="Both hearing" />
              </div>

              <TrendCard t={t} />

              <Card className="divide-y divide-steel">
                <div className="flex items-baseline justify-between px-4 py-2.5">
                  <p className="text-[0.8125rem] font-semibold">Recent alerts</p>
                  <p className="text-[0.6875rem] font-semibold text-signal">View all</p>
                </div>
                <div
                  className={cn(
                    'grid transition-[grid-template-rows,opacity] duration-500',
                    alertRaised ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  )}
                >
                  <div className="overflow-hidden">
                    <AlertRow
                      title="Cold room A above 8.0 °C"
                      detail={
                        resolved
                          ? 'Resolved · 6 min above the limit'
                          : acknowledged
                            ? 'Acknowledged by Hina R.'
                            : 'Not acknowledged · supervisor notified'
                      }
                      pill={resolved ? <Pill tone="ok">Resolved</Pill> : <Pill tone="critical">Critical</Pill>}
                      time={ALERT_AT}
                    />
                  </div>
                </div>
                <AlertRow
                  title="Freezer 1 door left open"
                  detail="Resolved · 3 min above the limit"
                  pill={<Pill tone="ok">Resolved</Pill>}
                  time="09:12"
                />
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* The same alert on the supervisor's phone */}
      <div
        aria-hidden
        className={cn(
          'pointer-events-none absolute top-[56%] -left-3 hidden w-52 rounded-2xl border border-steel bg-white p-3.5 font-sans shadow-[0_18px_40px_-18px_rgba(15,23,42,0.35)] transition-all duration-500 lg:block',
          alertRaised && !acknowledged ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
        )}
      >
        <div className="flex items-center gap-2 text-[0.6875rem] text-mute">
          <OmniMark size={16} />
          <span className="font-semibold text-ink">Omni Field</span>
          <span className="ml-auto">now</span>
        </div>
        <p className="mt-2 text-[0.8125rem] font-semibold text-ink">Cold room A above 8.0 °C</p>
        <p className="mt-0.5 text-[0.75rem] text-mute">8.4 °C at {ALERT_AT}. You are on duty for this room.</p>
      </div>

      <p className="mt-4 text-[0.8125rem] text-mute">Omni Field, shown with sample data.</p>
    </div>
  );
}

function Stat({ label, value, note, alert = false }: { label: string; value: string; note: string; alert?: boolean }) {
  return (
    <Card className="p-3">
      <Label className="flex items-center gap-1.5">
        {alert && <span className="inline-block size-1.5 rounded-full bg-alert" />}
        {label}
      </Label>
      <p className={cn('mt-1 text-[1.25rem] font-semibold tabular-nums', alert && 'text-alert')}>{value}</p>
      <p className="truncate text-[0.6875rem] text-mute">{note}</p>
    </Card>
  );
}

function AlertRow({ title, detail, pill, time }: { title: string; detail: string; pill: React.ReactNode; time: string }) {
  return (
    <div className="flex items-start gap-3 px-4 py-2.5">
      <div className="min-w-0">
        <p className="truncate text-[0.8125rem] font-semibold">{title}</p>
        <p className="truncate text-[0.6875rem] text-mute">{detail}</p>
      </div>
      <div className="ml-auto flex flex-col items-end gap-1">
        {pill}
        <span className="text-[0.625rem] text-mute tabular-nums">{time}</span>
      </div>
    </div>
  );
}

/** Temperature trend: the last readings against the 2–8 °C band, as the app's trend panel draws it. */
function TrendCard({ t }: { t: number }) {
  const W = 520;
  const H = 80;
  const pad = { l: 26, r: 8, t: 8, b: 16 };
  const lo = 0;
  const hi = 10;
  const n = 42;
  const y = (v: number) => pad.t + (1 - (v - lo) / (hi - lo)) * (H - pad.t - pad.b);
  const x = (i: number) => pad.l + (i / (n - 1)) * (W - pad.l - pad.r);
  const points = Array.from({ length: n }, (_, i) => tempAt(t - (n - 1 - i) * 400));
  const d = points.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  const last = points[n - 1];

  return (
    <Card className="p-4">
      <div className="flex items-baseline justify-between">
        <p className="text-[0.8125rem] font-semibold">Temperature trend</p>
        <p className="hidden text-[0.6875rem] text-mute sm:block">Cold room A · against the 2–8 °C corridor</p>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 h-auto w-full" aria-hidden>
        <rect x={pad.l} y={pad.t} width={W - pad.l - pad.r} height={y(8) - pad.t} fill="#fef3f2" />
        {[2, 8].map((v) => (
          <g key={v}>
            <line
              x1={pad.l}
              x2={W - pad.r}
              y1={y(v)}
              y2={y(v)}
              stroke={v === 8 ? '#b42318' : '#0c4a6e'}
              strokeDasharray="4 3"
              strokeWidth="1"
              opacity="0.7"
            />
            <text x={pad.l - 5} y={y(v) + 3} textAnchor="end" fontSize="9" fill="#64748b">
              {v}°
            </text>
          </g>
        ))}
        <path d={d} fill="none" stroke="#0c4a6e" strokeWidth="1.75" strokeLinejoin="round" />
        <circle cx={x(n - 1)} cy={y(last)} r="3.2" fill={last > 8 ? '#b42318' : '#0369a1'} stroke="#fff" strokeWidth="1.5" />
      </svg>
    </Card>
  );
}
