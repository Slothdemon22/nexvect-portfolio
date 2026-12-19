'use client';

/* The readings strip under the hero: a slow, seamless row of live chips fed
   by the shared sensor simulation. Each chip updates on its own beat; only the
   digits that change roll. Hovering eases the scroll to a stop and shows a
   tooltip. Purely decorative sample data, so the whole strip is hidden from
   assistive tech and never read out. */

import { useReducedMotionSafe } from '@/lib/use-reduced';
import { memo, useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { GATEWAYS, primeExcursion, sensorDef, useReading, useSimulation } from '@/lib/sim';
import { loadTiming } from '@/lib/motion';
import { onTheme, reachTime } from '@/lib/theme';
import { RollingNumber } from '@/components/motion/rolling-number';
import { Sparkline } from '@/components/motion/sparkline';

/** The strip's order. T-05 lives on the platform section, where its story is told. */
const ITEMS = ['E-05', 'GW-2', 'T-03', 'T-01', 'T-02', 'E-04', 'GW-3', 'E-06'];
const LOOP_S = 45;


const SensorChip = memo(function SensorChip({ id, still, onHover }: { id: string; still: boolean; onHover: (id: string | null, el?: HTMLElement) => void }) {
  const r = useReading(id);
  const s = sensorDef(id)!;
  const tone = r.alert ? 'var(--twin-red)' : 'var(--twin-ok)';
  return (
    <span
      className="ticker-chip group flex items-center gap-2.5 rounded-md border border-transparent px-2.5 py-1.5 whitespace-nowrap transition-[transform,border-color,background-color] duration-200"
      data-alert={r.alert || undefined}
      onPointerEnter={(e) => onHover(id, e.currentTarget)}
      onPointerLeave={() => onHover(null)}
    >
      <span className="relative flex size-2">
        <span className="ticker-dot size-2 rounded-full" style={{ background: tone }} />
        {!still && <span key={r.n} className={cn('absolute inset-0 rounded-full', r.alert ? 'pulse-fast' : 'pulse-once')} style={{ borderColor: tone }} />}
      </span>
      <span className="font-semibold text-ink">{id}</span>
      <span className="text-mute">{s.loc}</span>
      <span className={r.alert ? 'text-alert' : 'text-ink'}>
        <RollingNumber value={r.value} unit="°C" width={7} />
      </span>
      <Sparkline points={r.spark} n={still ? 0 : r.n} tone={r.alert ? 'alert' : 'ok'} self />
      {r.alert ? (
        <span key="above" className="type-in text-alert">
          above limit
        </span>
      ) : (
        <span key="in" className="chip-fade hidden text-mute sm:inline">
          in range
        </span>
      )}
      <span className="hidden text-mute tabular-nums sm:inline">{s.rssi} dBm</span>
    </span>
  );
});

const GatewayChip = memo(function GatewayChip({ id, still, onHover }: { id: string; still: boolean; onHover: (id: string | null, el?: HTMLElement) => void }) {
  const r = useReading(id);
  const g = GATEWAYS.find((x) => x.id === id)!;
  return (
    <span
      className="ticker-chip flex items-center gap-2.5 rounded-md border border-transparent px-2.5 py-1.5 whitespace-nowrap transition-[transform,border-color] duration-200"
      onPointerEnter={(e) => onHover(id, e.currentTarget)}
      onPointerLeave={() => onHover(null)}
    >
      <span className="relative flex size-2">
        <span className="ticker-dot size-2 rounded-full bg-[var(--twin-blue)]" />
        {!still && <span key={r.n} className="pulse-once absolute inset-0 rounded-full" style={{ borderColor: 'var(--twin-blue)' }} />}
      </span>
      <span className="font-semibold text-ink">{id}</span>
      <span className="text-mute">online · {g.sensors} sensors</span>
      <svg width={11} height={9} viewBox="0 0 11 9" aria-hidden>
        {[0, 1, 2].map((b) => (
          <rect key={b} x={b * 4} y={6 - b * 3} width={3} height={3 + b * 3} rx={0.5} fill="var(--twin-blue)" opacity={b < (r.bars ?? 3) ? 1 : 0.2} />
        ))}
      </svg>
    </span>
  );
});

function Chip(props: { id: string; still: boolean; onHover: (id: string | null, el?: HTMLElement) => void }) {
  return props.id.startsWith('GW') ? <GatewayChip {...props} /> : <SensorChip {...props} />;
}

function Tooltip({ id }: { id: string }) {
  const r = useReading(id);
  const [, setNow] = useState(0);
  useEffect(() => {
    const t = window.setInterval(() => setNow((n) => n + 1), 1000);
    return () => window.clearInterval(t);
  }, []);
  const ago = Math.max(0, Math.round((Date.now() - r.lastAt) / 1000));
  const s = sensorDef(id);
  const g = GATEWAYS.find((x) => x.id === id);
  return (
    <>
      last reading {ago}s ago · {s ? s.gw : 'heard by 1 platform'}
      {s && <span className="text-mute"> · limit {s.limit.toFixed(1)}°C</span>}
      {g && <span className="text-mute"> · {g.sensors} sensors in range</span>}
    </>
  );
}

export default function TelemetryTicker() {
  const reduced = useReducedMotionSafe();
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [visible, setVisible] = useState(true);
  const [entered, setEntered] = useState(false);
  const [hover, setHover] = useState<{ id: string; x: number } | null>(null);
  const hovering = useRef(false);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0 });
    io.observe(el);
    const onVis = () => setVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVis);
    // Slide in shortly after the hero has painted.
    const t = window.setTimeout(() => setEntered(true), loadTiming.ticker * 1000);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      window.clearTimeout(t);
    };
  }, []);

  // Theme switch: each dot flashes once, as the reveal circle passes over it.
  useEffect(
    () =>
      onTheme((e) => {
        if (!e.animated || !e.origin || !e.radius || !e.duration || !rootRef.current) return;
        rootRef.current.querySelectorAll<HTMLElement>('.ticker-dot').forEach((dot) => {
          const r = dot.getBoundingClientRect();
          if (r.right < 0 || r.left > window.innerWidth) return;
          const d = Math.hypot(r.left + r.width / 2 - e.origin!.x, r.top + r.height / 2 - e.origin!.y);
          dot.style.setProperty('--flash-delay', `${reachTime(d, e.radius!, e.duration!).toFixed(3)}s`);
          dot.classList.remove('dot-flash');
          void dot.offsetWidth;
          dot.classList.add('dot-flash');
        });
      }),
    []
  );

  // The simulation runs only while the strip is on screen and the tab is visible.
  const live = inView && visible && entered;
  useSimulation(live);
  useEffect(() => {
    if (live) primeExcursion(6000);
  }, [live]);

  // Scroll: one rAF loop moving the track by transform; it eases to a stop on hover.
  useEffect(() => {
    if (!live || reduced) return;
    const track = trackRef.current;
    if (!track) return;
    let raf = 0;
    let x = 0;
    let v = 1;
    let last = performance.now();
    const startAt = last + 900; // after the chips have filled in
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const half = track.scrollWidth / 2;
      const target = now < startAt || hovering.current ? 0 : 1;
      v += (target - v) * (1 - Math.exp(-dt / 0.14));
      x -= ((half / LOOP_S) * v * dt) as number;
      if (-x >= half) x += half;
      track.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
      raf = requestAnimationFrame(step);
    };
    v = 0;
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [live, reduced]);

  const onHover = (id: string | null, el?: HTMLElement) => {
    hovering.current = !!id;
    if (!id || !el || !rootRef.current) return setHover(null);
    const r = el.getBoundingClientRect();
    const o = rootRef.current.getBoundingClientRect();
    setHover({ id, x: r.left - o.left });
  };

  const items = reduced ? ITEMS.slice(0, 5) : [...ITEMS, ...ITEMS];

  return (
    <div ref={rootRef} aria-hidden className="relative">
      {hover && (
        <div className="pointer-events-none absolute bottom-full z-10 mb-1.5 rounded-md border border-steel bg-sheet px-2.5 py-1.5 font-mono text-[0.6875rem] whitespace-nowrap text-ink shadow-[0_8px_20px_-12px_rgba(15,22,35,0.35)]" style={{ left: hover.x }}>
          <Tooltip id={hover.id} />
        </div>
      )}
      <div
        className={cn('relative overflow-hidden border-y border-steel bg-paper transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]', entered || reduced ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0')}
      >
        <div className="ticker-mask overflow-hidden pl-[9.5rem] sm:pl-44">
          <div ref={trackRef} className="flex w-max py-1.5 font-mono text-[0.6875rem] will-change-transform sm:text-[0.75rem]">
            {items.map((id, i) => (
              <span
                key={`${id}-${i}`}
                className={cn('pr-5 transition-[opacity,transform] duration-300 sm:pr-7', entered || reduced ? 'translate-x-0 opacity-100' : 'translate-x-3 opacity-0')}
                style={{ transitionDelay: reduced ? undefined : `${Math.min(i, 10) * 45}ms` }}
              >
                <Chip id={id} still={reduced} onHover={onHover} />
              </span>
            ))}
          </div>
        </div>
        <p className="absolute inset-y-0 left-0 flex items-center gap-2 bg-paper pr-3 pl-[clamp(1.25rem,4vw,3.5rem)] font-mono text-[0.6875rem] font-semibold tracking-[0.06em] text-ink">
          <span className="live-blink size-1.5 rounded-full bg-[var(--twin-ok)]" />
          LIVE SAMPLE
        </p>
      </div>
    </div>
  );
}

