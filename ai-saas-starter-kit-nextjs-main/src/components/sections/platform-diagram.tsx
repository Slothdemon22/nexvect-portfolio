'use client';

/* How it works, as "Follow the signal". On wide screens the section pins while
   you scroll, and the scroll moves one reading from a sensor on the wall,
   through a gateway and the platform, to a phone. Each layer wakes as the
   reading reaches it, and everything scrubs backwards cleanly. On phones the
   layers stack and each one wakes as it comes into view. With reduced motion
   nothing pins or moves: the finished, all-lit state shows. */

import { useReducedMotionSafe } from '@/lib/use-reduced';
import { useMotionValueEvent, useScroll, useSpring } from 'framer-motion';
import Link from 'next/link';
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { SectionHeader } from '@/components/ui/section-header';
import { GatewayArt, ModulesArt, PlatformArt, SensorsArt } from '@/components/signal/art';
import { clamp, SHOTS, signalAt, STACK_STOPS, type ShotId } from '@/components/signal/signal-state';
import { architecture } from '@/content/site';
import { cn } from '@/lib/utils';

type Mode = 'static' | 'pinned' | 'stacked';
const useIso = typeof window === 'undefined' ? useEffect : useLayoutEffect;
const mix = (w: number, a: string, b: string) => `color-mix(in srgb, ${a} ${Math.round(clamp(w) * 100)}%, ${b})`;

export default function PlatformDiagram({ id = 'how-it-works' }: { id?: string }) {
  const reduced = useReducedMotionSafe();
  const sectionRef = useRef<HTMLElement>(null);
  const olRef = useRef<HTMLOListElement>(null);
  const sqRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const liRefs = useRef<(HTMLLIElement | null)[]>([]);
  const [mode, setMode] = useState<Mode>('static');
  const modeRef = useRef<Mode>('static');
  const [p, setP] = useState(1);
  const pRef = useRef(1);
  const [centers, setCenters] = useState<[number, number][]>([]);
  const [, setTick] = useState(0);
  const shots = useRef<Partial<Record<ShotId, number>>>({});

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] });
  const smooth = useSpring(scrollYProgress, { stiffness: 70, damping: 22, restDelta: 0.0004 });

  // Pick the mode once we know the screen.
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const update = () => {
      const m: Mode = reduced ? 'static' : mq.matches ? 'pinned' : 'stacked';
      modeRef.current = m;
      setMode(m);
      const start = m === 'static' ? 1 : m === 'pinned' ? smooth.get() : 0;
      pRef.current = start;
      setP(start);
    };
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [reduced, smooth]);

  // One-shot moments replay only when p crosses them going forward.
  const advance = (next: number) => {
    const prev = pRef.current;
    if (next > prev) for (const [k, at] of Object.entries(SHOTS)) if (prev < at && next >= at) shots.current[k as ShotId] = performance.now();
    pRef.current = next;
    setP(next);
  };

  useMotionValueEvent(smooth, 'change', (v) => {
    if (modeRef.current === 'pinned') advance(v);
  });

  // Phones: each layer wakes as it comes into view, and p eases to its stop.
  const [stackTarget, setStackTarget] = useState(0);
  useEffect(() => {
    if (mode !== 'stacked') return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const i = liRefs.current.indexOf(e.target as HTMLLIElement);
          setStackTarget((cur) => Math.max(cur, STACK_STOPS[i]));
        }
      },
      { rootMargin: '0px 0px -30% 0px', threshold: 0.4 }
    );
    liRefs.current.forEach((li) => li && io.observe(li));
    return () => io.disconnect();
  }, [mode]);
  useEffect(() => {
    if (mode !== 'stacked') return;
    const from = pRef.current;
    const to = stackTarget;
    if (to <= from) return;
    const t0 = performance.now();
    const dur = 900 + (to - from) * 1400;
    let raf = 0;
    const step = (now: number) => {
      const q = clamp((now - t0) / dur);
      const e = q < 0.5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2;
      advance(from + (to - from) * e);
      if (q < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [stackTarget, mode]);

  // Keep one-shot rings moving for their second, even when the scroll stops.
  useEffect(() => {
    let raf = 0;
    const loop = () => {
      const now = performance.now();
      if (Object.values(shots.current).some((t) => t !== undefined && now - t < 1300)) setTick((n) => (n + 1) % 1e6);
      raf = requestAnimationFrame(loop);
    };
    if (mode !== 'static') raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [mode]);

  // Where each step's square sits, so the packet can travel between them.
  useIso(() => {
    const measure = () => {
      const ol = olRef.current;
      if (!ol) return;
      const o = ol.getBoundingClientRect();
      setCenters(
        sqRefs.current.map((el) => {
          if (!el) return [0, 0];
          const r = el.getBoundingClientRect();
          return [r.left - o.left + r.width / 2, r.top - o.top + r.height / 2];
        })
      );
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (olRef.current) ro.observe(olRef.current);
    return () => ro.disconnect();
  }, [mode]);

  const s = signalAt(mode === 'static' ? 1 : p);
  const now = typeof performance !== 'undefined' ? performance.now() : 0;
  const shot = (k: ShotId) => {
    const t = shots.current[k];
    if (t === undefined || mode === 'static') return null;
    const q = (now - t) / 1100;
    return q >= 0 && q < 1 ? q : null;
  };
  const pinned = mode === 'pinned';
  const horizontal = pinned || mode === 'static';

  const at = (f: number): [number, number] => {
    if (centers.length < 4) return [0, 0];
    const i = Math.min(2, Math.floor(f));
    const q = f - i;
    const a = centers[i];
    const b = centers[i + 1];
    return [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q];
  };

  const arts = [
    <SensorsArt key="s" w={s.w[0]} chip={s.sensorChip} blink={shot('blink')} />,
    <GatewayArt key="g" w={s.w[1]} ripple={shot('gateway')} converge={s.converge} />,
    <PlatformArt key="p" w={s.w[2]} points={s.points} tile={s.tile} rows={s.rows} alert={s.alert} />,
    <ModulesArt key="m" w={s.w[3]} phone={s.phone} cam={s.cam} tag={s.tag} />,
  ];

  return (
    <section ref={sectionRef} id={id} className={cn('bg-paper text-ink', pinned && 'lg:h-[290vh]')}>
      <div className={cn(pinned && 'lg:sticky lg:top-20 lg:flex lg:h-[calc(100svh-5rem)] lg:items-center')}>
        <div className={cn('shell grid w-full gap-y-8 py-20 lg:grid-cols-12 lg:gap-x-6', pinned ? 'lg:py-0' : 'lg:py-32')}>
          <div className="lg:col-span-2">
            <p className="flex items-center gap-3 text-sm font-medium text-mute">
              <span className="h-px w-6 bg-ink/40" aria-hidden />
              How it works
            </p>
            {pinned && (
              // Progress rail: one dot per layer, filling as the signal moves.
              <div aria-hidden className="relative mt-8 ml-[0.6875rem] hidden h-52 w-px bg-steel lg:block">
                <div className="absolute inset-x-0 top-0 origin-top bg-signal" style={{ height: `${clamp(p) * 100}%` }} />
                {[0, 1, 2, 3].map((i) => (
                  <span
                    key={i}
                    className="absolute -left-[4px] size-[9px] rounded-full border"
                    style={{
                      top: `calc(${(i / 3) * 100}% - 4.5px)`,
                      background: s.w[i] > 0.5 ? 'var(--twin-blue)' : 'var(--c-paper)',
                      borderColor: s.w[i] > 0.5 ? 'var(--twin-blue)' : 'var(--c-steel)',
                    }}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="min-w-0 lg:col-span-10">
            <SectionHeader
              title="From a sensor on the wall to an alert in your hand."
              lead="Four layers. The first three are the core platform; the fourth adds tracking and camera AI where you need them."
              className={cn(pinned && 'lg:mb-8 [&_h2]:lg:text-[clamp(1.9rem,2.7vw,2.6rem)] [&_p]:lg:mt-4 [&_p]:lg:text-[1.0625rem]')}
            />

            <ol ref={olRef} className="relative grid gap-y-12 lg:grid-cols-4 lg:gap-x-8">
              {architecture.map((layer, i) => {
                const w = s.w[i];
                const chipP = s.chips[i];
                const lit = w > 0.5;
                const fill = clamp(s.line - i);
                return (
                  <li
                    key={layer.title}
                    ref={(el) => {
                      liRefs.current[i] = el;
                    }}
                    className="relative pl-12 lg:pl-0"
                  >
                    <div aria-hidden className="mb-5 max-w-[17rem] lg:mb-5 lg:flex lg:h-[8.75rem] lg:max-w-none lg:items-end [&>svg]:lg:h-full [&>svg]:lg:w-auto [&>svg]:lg:max-w-full">
                      {arts[i]}
                    </div>

                    {/* connector to the next step: the packet's path */}
                    {i < 3 && (
                      <span
                        aria-hidden
                        className="absolute top-[1.4375rem] -bottom-12 left-[0.6875rem] w-px bg-steel lg:top-[calc(8.75rem+1.25rem+0.6875rem)] lg:-right-8 lg:bottom-auto lg:left-[1.4375rem] lg:h-px lg:w-auto"
                      >
                        <span
                          className="absolute inset-0 bg-signal-deep"
                          style={{ transformOrigin: horizontal ? 'left center' : 'center top', transform: horizontal ? `scaleX(${fill})` : `scaleY(${fill})` }}
                        />
                      </span>
                    )}

                    <span
                      ref={(el) => {
                        sqRefs.current[i] = el;
                      }}
                      aria-hidden
                      className="absolute top-0 left-0 flex size-[1.4375rem] items-center justify-center border text-[0.75rem] font-semibold tabular-nums transition-colors duration-300 lg:relative"
                      style={{
                        background: lit ? 'var(--twin-blue)' : 'var(--c-paper)',
                        borderColor: lit ? 'var(--twin-blue)' : mix(Math.max(0.35, w), 'var(--c-ink)', 'var(--c-steel)'),
                        color: lit ? 'var(--twin-on-accent)' : mix(Math.max(0.4, w), 'var(--c-ink)', 'var(--c-mute)'),
                      }}
                    >
                      {i + 1}
                    </span>
                    <h3 className={cn('title lg:mt-4', pinned && 'lg:text-[1.375rem]')} style={{ color: mix(0.3 + 0.7 * w, 'var(--c-ink)', 'var(--twin-sleep)') }}>
                      {layer.title}
                    </h3>
                    <p className={cn('mt-3 text-mute', pinned && 'lg:mt-2 lg:text-[0.9375rem]')} style={{ opacity: 0.4 + 0.6 * w }}>
                      {layer.body}
                    </p>
                    <ul className={cn('mt-5 flex flex-wrap gap-2', pinned && 'lg:mt-4 lg:gap-1.5')}>
                      {layer.parts.map((part, j) => {
                        const q = clamp(chipP * 1.8 - j * 0.22);
                        const alertChip = i === 2 && part.label === 'Alerts' && s.alert > 0;
                        const flash = alertChip && shot('alert') !== null && Math.floor((shot('alert') ?? 0) * 8) % 2 === 0;
                        const style: CSSProperties = {
                          opacity: 0.35 + 0.65 * q,
                          transform: `translateY(${(1 - q) * 8}px)`,
                          ...(alertChip ? { borderColor: 'var(--twin-red)', color: 'var(--twin-red)', background: flash ? 'var(--twin-red-soft)' : undefined } : {}),
                        };
                        return (
                          <li key={part.label} style={style}>
                            {part.href ? (
                              <Link href={part.href} className="block border border-ink/30 bg-sheet px-3 py-1.5 text-sm font-medium transition-colors hover:border-ink">
                                {part.label}
                              </Link>
                            ) : (
                              <span className="block border border-ink/20 px-3 py-1.5 text-sm" style={alertChip ? { borderColor: 'inherit' } : undefined}>
                                {part.label}
                              </span>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </li>
                );
              })}

              {/* The packet, with a short trail and its payload riding on top */}
              {mode !== 'static' &&
                centers.length === 4 &&
                s.packets.map((pk, k) => {
                  const [x, y] = at(pk.f);
                  const color = mix(pk.red, 'var(--twin-red)', 'var(--twin-blue)');
                  const off = pk.dy ?? 0;
                  const px = horizontal ? x : x + off;
                  const py = horizontal ? y + off : y;
                  return (
                    <span key={k} aria-hidden className="pointer-events-none absolute top-0 left-0" style={{ transform: `translate(${px}px, ${py}px)`, opacity: pk.op }}>
                      {[3, 2, 1].map((g) => {
                        const [gx, gy] = at(Math.max(0, pk.f - g * 0.035));
                        return (
                          <span
                            key={g}
                            className="absolute size-3 rounded-[2px]"
                            style={{ background: color, opacity: 0.12 * (4 - g), transform: `translate(${(horizontal ? gx : gx + off) - px - 6}px, ${(horizontal ? gy + off : gy) - py - 6}px)` }}
                          />
                        );
                      })}
                      <span className="absolute -top-[9px] -left-[9px] size-[18px] rounded-[3px]" style={{ background: color }} />
                      {pk.label && (
                        <span
                          className={cn(
                            'absolute font-mono text-[0.75rem] whitespace-nowrap',
                            horizontal ? '-top-9 left-0 -translate-x-1/2' : 'top-0 left-5 -translate-y-1/2 rounded-full bg-paper/90 px-2 py-0.5'
                          )}
                          style={{ color, opacity: pk.labelOp, filter: `blur(${(1 - (pk.labelOp ?? 1)) * 3}px)` }}
                        >
                          {pk.label}
                        </span>
                      )}
                    </span>
                  );
                })}
            </ol>

            <p className={cn('mt-12 text-lead font-medium text-ink', pinned && 'lg:mt-8')} style={{ opacity: mode === 'static' ? 1 : s.closing, transform: `translateY(${(1 - (mode === 'static' ? 1 : s.closing)) * 8}px)` }}>
              About 2 seconds from wall to hand.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
