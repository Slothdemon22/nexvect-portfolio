'use client';

import { useReducedMotion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { scenarios, type ScenarioId } from '@/content/scenarios';
import { Pause, Play } from '@/components/ui/icons';
import { cn } from '@/lib/utils';
import ClimateScene from './climate-scene';
import FloorScene from './floor-scene';
import HeroStage from './hero-stage';

const DEFAULT_HOLD_MS = 7000;
const SCENE_CLASS =
  'block h-auto w-[190%] max-w-none transition-transform duration-700 ease-out max-sm:translate-x-(--pan) sm:w-full';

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

/**
 * The live feed: a scene inside a monitor frame, with tabs that switch what
 * the system is looking at. The climate scenario has its own scene; the rest
 * share the factory floor. Sits on dark grounds only.
 */
export default function ScenarioFeed({
  ids,
  autoplay = false,
  boot = false,
  stage = false,
  className,
}: {
  /** Limit the feed to these scenarios. One id renders without tabs. */
  ids?: ScenarioId[];
  /** Step through the scenarios until the visitor picks one. */
  autoplay?: boolean;
  /** Play the scan-in reveal on first paint. */
  boot?: boolean;
  /** Present the frame as the hero stage: tilted in 3D, with floating cards that follow the pointer. */
  stage?: boolean;
  className?: string;
}) {
  const list = useMemo(() => scenarios.filter((s) => !ids || ids.includes(s.id)), [ids]);
  const [activeId, setActiveId] = useState<ScenarioId>(list[0].id);
  const [auto, setAuto] = useState(autoplay);
  const [booting, setBooting] = useState(boot);
  const [inView, setInView] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const reduced = useReducedMotion();
  const clock = useClock();
  // The climate scene reports when its cold room crosses the limit, so the stage can show the alert at that moment.
  const [climateAlert, setClimateAlert] = useState(false);

  const active = list.find((s) => s.id === activeId) ?? list[0];
  const index = list.indexOf(active);
  const cycling = auto && inView && !reduced && list.length > 1;
  const holdMs = active.hold ? active.hold * 1000 : DEFAULT_HOLD_MS;
  const toast =
    active.id === 'climate' && !climateAlert
      ? { title: 'All sensors in range', detail: '3 sensors reporting', tone: 'ok' as const }
      : { ...active.toast, tone: 'alert' as const };

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!cycling) return;
    const id = window.setTimeout(() => {
      setBooting(false);
      setActiveId(list[(index + 1) % list.length].id);
    }, holdMs + (booting ? 1000 : 0));
    return () => window.clearTimeout(id);
  }, [cycling, index, list, booting, holdMs]);

  const choose = (i: number, focus = false) => {
    setAuto(false);
    setBooting(false);
    setActiveId(list[i].id);
    if (focus) tabRefs.current[i]?.focus();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const last = list.length - 1;
    if (e.key === 'ArrowRight') choose(index === last ? 0 : index + 1, true);
    else if (e.key === 'ArrowLeft') choose(index === 0 ? last : index - 1, true);
    else if (e.key === 'Home') choose(0, true);
    else if (e.key === 'End') choose(last, true);
    else return;
    e.preventDefault();
  };

  const frame = (
        <div
          className="relative overflow-hidden rounded-[4px] border border-white/15 bg-hull"
          // The scene is zoomed on small screens; --pan slides it to where the action is.
          style={{ '--pan': `${active.pan}%` } as CSSProperties}
        >
          {active.id === 'climate' ? (
            <ClimateScene boot={booting} onAlert={setClimateAlert} className={SCENE_CLASS} />
          ) : (
            <FloorScene scenario={active.id} boot={booting} className={SCENE_CLASS} />
          )}
          <div className="osd pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between bg-gradient-to-b from-hull/80 to-transparent px-3.5 pt-3.5 pb-6 text-white/80">
            <span className="whitespace-pre">{active.cam}</span>
            <span className="flex items-center gap-2">
              <span className="blink size-1.5 rounded-full bg-signal" aria-hidden />
              <span>LIVE</span>
              <span className="tabular-nums">{clock ?? '--:--:--'}</span>
            </span>
          </div>
          <p className="osd pointer-events-none absolute bottom-3 left-3.5 text-white/45">simulated feed</p>
          {autoplay && list.length > 1 && !reduced && (
            <button
              type="button"
              onClick={() => {
                setBooting(false);
                setAuto((v) => !v);
              }}
              aria-label={auto ? 'Pause the rotating scenarios' : 'Play the rotating scenarios'}
              className="osd absolute right-2.5 bottom-2 flex items-center gap-1.5 border border-white/25 bg-hull/70 px-2.5 py-2 text-white/80 transition-colors hover:border-white hover:text-white"
            >
              {auto ? <Pause /> : <Play />}
              {auto ? 'pause' : 'play'}
            </button>
          )}
        </div>
  );

  return (
    <div ref={rootRef} className={cn('min-w-0', className)}>
      {stage ? (
        <HeroStage scenarioId={active.id} toast={toast}>
          {frame}
        </HeroStage>
      ) : (
        frame
      )}

      {list.length > 1 && (
        <div
          role="tablist"
          aria-label="What the system is looking for"
          onKeyDown={onKeyDown}
          className="-mx-5 flex overflow-x-auto px-5 [scrollbar-width:none] sm:mx-0 sm:px-0 md:grid md:overflow-visible"
          style={{ gridTemplateColumns: `repeat(${list.length}, minmax(0, 1fr))` }}
        >
          {list.map((s, i) => {
            const selected = s.id === active.id;
            return (
              <button
                key={s.id}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`feed-tab-${s.id}`}
                aria-selected={selected}
                aria-controls="feed-panel"
                tabIndex={selected ? 0 : -1}
                onClick={() => choose(i)}
                className={cn(
                  'relative shrink-0 border-t py-4 pr-6 text-left text-[0.9375rem] font-medium whitespace-nowrap transition-colors md:pr-2',
                  selected ? 'border-white/40 text-white' : 'border-white/15 text-white/55 hover:text-white'
                )}
              >
                {s.label}
                {selected && (
                  <span
                    key={`${s.id}-${cycling}`}
                    aria-hidden
                    className="absolute inset-x-0 -top-px h-0.5 origin-left bg-signal"
                    style={cycling ? { animation: `tab-progress ${holdMs}ms linear both` } : undefined}
                  />
                )}
              </button>
            );
          })}
        </div>
      )}

      <div
        id="feed-panel"
        role={list.length > 1 ? 'tabpanel' : undefined}
        aria-labelledby={list.length > 1 ? `feed-tab-${active.id}` : undefined}
        aria-live={auto ? 'off' : 'polite'}
        className={cn('grid gap-x-6 gap-y-2 text-[0.9375rem] sm:grid-cols-2', list.length > 1 ? 'pt-2' : 'pt-5')}
      >
        <p className="text-white/65">{active.caption}</p>
        <p className="flex gap-2.5 text-white">
          <span
            aria-hidden
            className={cn('mt-[0.55em] size-2 shrink-0', active.outcome.tone === 'alert' ? 'bg-alert' : 'bg-signal')}
          />
          {active.outcome.text}
        </p>
      </div>
    </div>
  );
}
