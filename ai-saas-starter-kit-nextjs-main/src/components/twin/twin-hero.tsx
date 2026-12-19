'use client';

/* The hero's product film: one isometric digital twin of a small facility,
   shot as one continuous take. A single clock t drives the whole scene; the
   five tabs are chapters on it. Choosing a tab flies the camera there. */

import { useReducedMotionSafe } from '@/lib/use-reduced';
import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { scenarios, twinTimeline as TL, type ScenarioId } from '@/content/scenarios';
import { Pause, Play } from '@/components/ui/icons';
import { cn } from '@/lib/utils';
import { makeProjector, makeView } from './iso';
import { camEase, clamp, seg, win } from './math';
import { alertAt, cameraAt, CHAPTERS, chapterAt, coldTemp, e03Temp, E03_LIMIT, focusAt, FOCUS_DIM, LOOP, LOOP_TO, mixCam, OK_TOAST, type CamPose } from './timeline';
import { drive, release } from '@/lib/sim';
import { reachTime, useTheme } from '@/lib/theme';
import { drawWorld } from './world';
import { Overlay } from './overlay';

const TAB_IDS: ScenarioId[] = ['climate', 'tags', 'ppe', 'sop', 'zones'];
const TABS = TAB_IDS.map((id) => ({ s: scenarios.find((x) => x.id === id)!, c: CHAPTERS.find((c) => c.id === id)! }));
const FLIGHT_MS = TL.flight * 1000;
const spring = { type: 'spring' as const, stiffness: 220, damping: 26, mass: 0.9 };
const CAMS = [...new Set(TABS.map(({ s }) => s.cam))];

/** Convex hull of a few screen points (monotone chain), as an SVG points string. */
function hull(pts: [number, number][]) {
  const a = [...pts].sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  const cross = (o: number[], p: number[], q: number[]) => (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0]);
  const half = (list: [number, number][]) => {
    const out: [number, number][] = [];
    for (const p of list) {
      while (out.length >= 2 && cross(out[out.length - 2], out[out.length - 1], p) <= 0) out.pop();
      out.push(p);
    }
    out.pop();
    return out;
  };
  return [...half(a), ...half([...a].reverse())].map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
}

function useClock() {
  const [now, setNow] = useState<string | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date().toLocaleTimeString('en-GB', { hour12: false }));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);
  return now;
}

export default function TwinHero({ className }: { className?: string }) {
  const reduced = useReducedMotionSafe();
  const clock = useClock();
  const rootRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const tRef = useRef(0);
  const [t, setT] = useState(0);
  const [, setTick] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [inView, setInView] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const [compact, setCompact] = useState(false);
  const [flying, setFlying] = useState(false);
  const flight = useRef<{ from: CamPose; start: number } | null>(null);
  const lastCam = useRef<CamPose | null>(null);
  const pointer = useRef({ tx: 0, ty: 0, x: 0, y: 0 });

  // Night shift: in the dark theme the lamps are on. A switch made with the toggle turns them on with a
  // flicker and shows a "Night shift" chip for about 2 s; switching back flashes "Day shift" once.
  // The film itself never restarts.
  const { theme, event: themeEvent } = useTheme();
  const [shiftChip, setShiftChip] = useState<'night' | 'day' | null>(null);
  // When the reveal circle reaches the middle of the film: the lamps start then.
  const lampDelay = useRef(0);
  useEffect(() => {
    if (!themeEvent?.animated || reduced) return;
    const el = frameRef.current;
    if (el && themeEvent.origin && themeEvent.radius && themeEvent.duration) {
      const r = el.getBoundingClientRect();
      const d = Math.hypot(r.left + r.width / 2 - themeEvent.origin.x, r.top + r.height / 2 - themeEvent.origin.y);
      lampDelay.current = reachTime(d, themeEvent.radius, themeEvent.duration);
    } else lampDelay.current = 0;
    setShiftChip(themeEvent.theme === 'dark' ? 'night' : 'day');
    const tm = window.setTimeout(() => setShiftChip(null), themeEvent.theme === 'dark' ? 2000 : 1200);
    return () => window.clearTimeout(tm);
  }, [themeEvent, reduced]);

  // Reduced motion: a still, fully labelled frame per chapter; nothing plays.
  useEffect(() => {
    if (reduced) {
      tRef.current = TABS[0].c.still;
      setT(tRef.current);
      setPlaying(false);
    }
  }, [reduced]);

  // Review aid: ?twin=<seconds> opens the film paused at that moment.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('twin');
    if (q !== null && !Number.isNaN(Number(q))) {
      tRef.current = clamp(Number(q), 0, LOOP - 0.01);
      setT(tRef.current);
      setPlaying(false);
    }
  }, []);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    const onVis = () => setPageVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVis);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setCompact(e.contentRect.width < 560));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // One clock. It only runs while the hero is on screen and the tab is visible.
  const running = !reduced && inView && pageVisible && (playing || flying);
  useEffect(() => {
    if (!running) return;
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (playing) {
        let nt = tRef.current + dt;
        if (nt >= LOOP) nt = LOOP_TO + (nt - LOOP);
        tRef.current = nt;
      }
      const pt = pointer.current;
      pt.x += (pt.tx - pt.x) * 0.06;
      pt.y += (pt.ty - pt.y) * 0.06;
      if (flight.current && now - flight.current.start >= FLIGHT_MS) {
        flight.current = null;
        setFlying(false);
      }
      setT(tRef.current);
      setTick((n) => (n + 1) % 1e6);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [running, playing]);

  const seek = useCallback(
    (i: number, focus = false) => {
      const c = TABS[i].c;
      if (reduced) {
        tRef.current = c.still;
        setT(c.still);
      } else {
        flight.current = { from: lastCam.current ?? cameraAt(tRef.current), start: performance.now() };
        tRef.current = c.start + 1.0;
        setT(tRef.current);
        setFlying(true);
      }
      if (focus) tabRefs.current[i]?.focus();
    },
    [reduced]
  );

  /* ───────── Frame state for this render ───────── */
  const chapter = chapterAt(t);
  const active = chapter.id === 'open' ? 0 : chapter.id === 'outro' ? TABS.length - 1 : TAB_IDS.indexOf(chapter.id as ScenarioId);
  const progress = chapter.id === 'open' ? 0 : chapter.id === 'outro' ? 1 : seg(t, chapter.start, chapter.end);
  const tab = TABS[active];

  let cam = reduced ? { ...(chapter.camera as CamPose), pitch: 35.26 } : cameraAt(t);
  if (!reduced && flight.current && typeof performance !== 'undefined') {
    const p = camEase(clamp((performance.now() - flight.current.start) / FLIGHT_MS));
    cam = mixCam(flight.current.from, cam, p);
  }
  lastCam.current = cam;

  const W = compact ? 560 : 960;
  const H = compact ? 640 : 600;
  const scale = compact ? 0.64 * (1 + (TL.mobileZoom - 1) * clamp((cam.zoom - 0.92) / 0.5)) : 1;
  const P = makeProjector(cam.pitch);
  // On phones the cards sit along the bottom, so the action is framed in the upper part.
  // On phones the SOP card covers the lower part of the frame, so station B rides higher while it shows.
  const sopLift = compact && !reduced ? win(t, 29.0, 37.3, 0.6, 0.6) * 64 : compact && chapter.id === 'sop' ? 64 : 0;
  const view = makeView(P, cam, W, H, scale, compact ? H * (0.5 - 0.12 * clamp((cam.zoom - 0.92) / 0.5)) + 14 - sopLift : H / 2 + 14);
  const night = theme === 'dark' && !reduced;
  const nightSince = themeEvent?.animated && themeEvent.theme === 'dark' && typeof performance !== 'undefined' ? (performance.now() - themeEvent.at) / 1000 - lampDelay.current : Infinity;
  const world = drawWorld(P, t, { motion: !reduced, night, nightSince });
  // Focus: the chapter's area stays at full strength, the rest of the floor steps back.
  const focus = focusAt(t);
  const focusHull = focus && focus.k > 0.005
    ? hull(
        [0, 1].flatMap((i) => [0, 1].flatMap((j) => [0, focus.box[4]].map((z) => P.p(focus.box[i * 2], focus.box[1 + j * 2], z) as [number, number])))
      )
    : null;
  const par = pointer.current;
  const shift = (amt: number) => `translate(${(par.x * amt).toFixed(2)} ${(par.y * amt * 0.7).toFixed(2)})`;

  const alert = alertAt(t);
  const toast = alert ? { key: `${alert.chapter.id}`, title: alert.title, detail: alert.detail, tone: 'alert' as const } : { key: 'ok', ...OK_TOAST, tone: 'ok' as const };

  // The film owns T-01 (cold room door) and E-03 (machine running hot) while it is on screen.
  // It pushes them into the shared simulation, so the strip and the platform tiles react on the same beat.
  const coldAlert = alert?.chapter.id === 'climate';
  const coldValue = Math.round(coldTemp(t) * 10) / 10;
  const e3Value = Math.round(e03Temp(t) * 10) / 10;
  const e3Alert = e3Value > E03_LIMIT;
  useEffect(() => {
    if (!reduced) drive('T-01', coldValue, coldAlert);
  }, [coldAlert, coldValue, reduced]);
  useEffect(() => {
    if (!reduced) drive('E-03', e3Value, e3Alert);
  }, [e3Alert, e3Value, reduced]);
  useEffect(
    () => () => {
      release('T-01');
      release('E-03');
    },
    []
  );

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const lastI = TABS.length - 1;
    if (e.key === 'ArrowRight') seek(active === lastI ? 0 : active + 1, true);
    else if (e.key === 'ArrowLeft') seek(active === 0 ? lastI : active - 1, true);
    else if (e.key === 'Home') seek(0, true);
    else if (e.key === 'End') seek(lastI, true);
    else return;
    e.preventDefault();
  };

  return (
    <div ref={rootRef} className={cn('min-w-0', className)}>
      <div className="relative">
        <div
          ref={frameRef}
          className="twin-frame relative overflow-hidden rounded-xl border border-steel shadow-[0_1px_2px_rgba(15,23,42,0.05),0_24px_60px_-28px_rgba(15,23,42,0.3)]"
          onPointerMove={(e) => {
            if (e.pointerType !== 'mouse') return;
            const r = e.currentTarget.getBoundingClientRect();
            pointer.current.tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
            pointer.current.ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
          }}
          onPointerLeave={() => {
            pointer.current.tx = 0;
            pointer.current.ty = 0;
          }}
        >
          <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={`${tab.s.label}: ${tab.s.caption}`}>
            <filter id="twin-desat">
              <feColorMatrix type="saturate" values={(1 - 0.7 * world.desat).toFixed(3)} />
            </filter>
            <filter id="twin-outline" x="-40%" y="-20%" width="180%" height="140%">
              <feMorphology in="SourceAlpha" operator="dilate" radius="1.1" result="grow" />
              <feFlood style={{ floodColor: 'var(--twin-blue)' }} floodOpacity={win(t, 29.4, 37.2, 0.4, 0.4)} />
              <feComposite in2="grow" operator="in" result="ring" />
              <feMerge>
                <feMergeNode in="ring" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="twin-feather" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="10" />
            </filter>
            {focusHull && (
              <mask id="twin-focus" maskUnits="userSpaceOnUse" x={-4000} y={-4000} width={8000} height={8000} style={{ maskType: 'luminance' }}>
                <rect x={-4000} y={-4000} width={8000} height={8000} fill="#fff" fillOpacity={1 - FOCUS_DIM * focus!.k} />
                <polygon points={focusHull} fill="#fff" stroke="#fff" strokeWidth={18} strokeLinejoin="round" filter="url(#twin-feather)" />
              </mask>
            )}
            <g transform={shift(-3)} filter={world.desat > 0.01 ? 'url(#twin-desat)' : undefined}>
              <g transform={view.transform} mask={focusHull ? 'url(#twin-focus)' : undefined}>
                {world.floor}
                {world.objects}
                {world.fx}
              </g>
            </g>
            <g transform={shift(-6)}>
              <Overlay t={t} view={{ ...view, at: (x, y, z) => view.at(x, y, z) }} labels={world.labels} W={W} H={H} compact={compact} showPhone={!compact} />
            </g>
          </svg>

          <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center gap-2.5 border-b border-steel bg-sheet/90 px-3.5 py-2 text-[0.75rem] text-mute backdrop-blur-[2px]">
            {/* Every label sits in the same cell and cross-fades, so the bar never shows a blank. */}
            <span className="grid min-w-0">
              {CAMS.map((c) => (
                <span
                  key={c}
                  aria-hidden={c !== tab.s.cam}
                  className="truncate font-semibold text-ink [grid-area:1/1] transition-[opacity,transform] duration-[var(--dur-base)] ease-[var(--ease-out-expo)]"
                  style={{ opacity: c === tab.s.cam ? 1 : 0, transform: `translateY(${c === tab.s.cam ? 0 : 3}px)` }}
                >
                  {c}
                </span>
              ))}
            </span>
            <span className="rounded-full bg-ok-soft px-2 py-0.5 font-semibold text-ok">Live</span>
            <span className="tabular-nums">{clock ?? '--:--:--'}</span>
            <AnimatePresence>
              {shiftChip && (
                <motion.span
                  key={shiftChip}
                  initial={{ opacity: 0, y: 4 }}
                  animate={shiftChip === 'day' ? { opacity: [0, 1, 1, 0], y: 0 } : { opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={shiftChip === 'day' ? { duration: 1.2, times: [0, 0.15, 0.7, 1] } : { duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="flex items-center gap-1.5 rounded-full border border-steel px-2 py-0.5 font-mono text-[0.6875rem] text-ink"
                >
                  <span aria-hidden className={cn('size-1.5 rounded-full', shiftChip === 'night' ? 'bg-[var(--twin-lamp)] ring-1 ring-ink/30' : 'bg-[var(--twin-blue)]')} />
                  {shiftChip === 'night' ? 'night shift' : 'day shift'}
                </motion.span>
              )}
            </AnimatePresence>
          </div>

          {!reduced && (
            <button
              type="button"
              onClick={() => setPlaying((v) => !v)}
              aria-label={playing ? 'Pause the product film' : 'Play the product film'}
              className="absolute bottom-2 left-2.5 flex items-center gap-1.5 rounded-md border border-steel bg-sheet px-2.5 py-1.5 text-[0.75rem] text-mute transition-colors hover:border-ink/40 hover:text-ink"
            >
              {playing ? <Pause /> : <Play />}
              {playing ? 'pause' : 'play'}
            </button>
          )}
        </div>

        {/* The alert as the supervisor gets it, at the frame's corner */}
        <div className="pointer-events-none absolute -top-[4.25rem] right-2 w-[14.5rem] sm:-top-9 sm:-right-4 sm:w-[16rem]">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={toast.key}
              initial={reduced ? false : { opacity: 0, y: -10, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduced ? undefined : { opacity: 0, y: 6, scale: 0.98, transition: { duration: 0.25 } }}
              transition={spring}
              className={cn(
                'flex items-start gap-3 rounded-xl border bg-sheet p-3 text-ink shadow-[0_18px_40px_-18px_rgba(15,23,42,0.35)] sm:p-3.5',
                toast.tone === 'alert' ? 'border-alert/30' : 'border-steel'
              )}
            >
              <span aria-hidden className={cn('mt-1.5 size-2 shrink-0 rounded-full', toast.tone === 'alert' ? 'bg-alert' : 'bg-ok')} />
              <span>
                <span className="block text-[0.875rem] leading-snug font-semibold sm:text-[0.9375rem]">{toast.title}</span>
                <span className="mt-0.5 block text-[0.8125rem] text-mute sm:text-sm">{toast.detail}</span>
              </span>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <div
        role="tablist"
        aria-label="Chapters of the product film"
        onKeyDown={onKeyDown}
        className="-mx-5 flex overflow-x-auto px-5 [scrollbar-width:none] sm:mx-0 sm:px-0 md:grid md:overflow-visible"
        style={{ gridTemplateColumns: `repeat(${TABS.length}, minmax(0, 1fr))` }}
      >
        {TABS.map(({ s }, i) => {
          const selected = i === active;
          return (
            <button
              key={s.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`twin-tab-${s.id}`}
              aria-selected={selected}
              aria-controls="twin-panel"
              tabIndex={selected ? 0 : -1}
              onClick={() => seek(i)}
              className={cn(
                'relative shrink-0 border-t py-4 pr-6 text-left text-[0.9375rem] font-medium whitespace-nowrap transition-colors duration-500 md:pr-2',
                selected ? 'border-ink/30 text-ink' : 'border-steel text-mute hover:text-ink'
              )}
            >
              {s.label}
              {selected && (
                <span
                  aria-hidden
                  className="absolute inset-x-0 -top-px h-0.5 origin-left rounded-full bg-signal"
                  style={{ transform: `scaleX(${reduced ? 1 : progress})` }}
                />
              )}
            </button>
          );
        })}
      </div>

      <div id="twin-panel" role="tabpanel" aria-labelledby={`twin-tab-${tab.s.id}`} aria-live={playing ? 'off' : 'polite'} className="pt-2 text-[0.9375rem]">
        {/* All five captions share one grid cell: the tallest sets the height, and
            the old text fades out while the new fades in, so nothing jumps or goes blank. */}
        <div className="grid">
          {TABS.map(({ s }) => {
            const on = s.id === tab.s.id;
            return (
              <div
                key={s.id}
                aria-hidden={!on}
                className="grid gap-x-6 gap-y-2 [grid-area:1/1] transition-opacity duration-[var(--dur-slow)] ease-[var(--ease-out-expo)] sm:grid-cols-2"
                style={{ opacity: on ? 1 : 0 }}
              >
                <p className="text-mute">{s.caption}</p>
                <p className="flex gap-2.5 text-ink">
                  <span aria-hidden className={cn('mt-[0.55em] size-2 shrink-0 rounded-full', s.outcome.tone === 'alert' ? 'bg-alert' : 'bg-signal')} />
                  {s.outcome.text}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
