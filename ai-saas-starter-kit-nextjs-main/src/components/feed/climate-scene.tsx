'use client';

import { useReducedMotion } from 'framer-motion';
import { memo, useEffect, useRef, useState } from 'react';
import {
  coldRoom,
  door,
  doorOpenFor,
  dryStore,
  fmt,
  GATEWAYS,
  LIMIT,
  pallet,
  PERIOD,
  wrap,
} from '@/lib/climate-sim';

/**
 * The cold store, seen in section, with its sensors reporting live.
 *
 * A temperature sensor (T-01) is fixed in the cold room. An environmental
 * sensor (E-02) rides a pallet out to the dock, reporting temperature, signal
 * strength and location as it goes. The door is left open, the room warms
 * past its limit and the trace underneath crosses the line.
 *
 * Every moving part is drawn from src/lib/climate-sim.ts at the current time.
 */

const SIGNAL = 'var(--c-signal)';
const ALERT = 'var(--c-alert)';
const HULL = 'var(--scene-bg)';
const BODY = 'var(--scene-body)';
const LINE = 'rgb(var(--ink-rgb) / 0.5)';
const FAINT = 'rgb(var(--ink-rgb) / 0.16)';
const GHOST = 'rgb(var(--ink-rgb) / 0.07)';
const MONO = 'var(--font-jetbrains), ui-monospace, monospace';

const CHAR = 7.5;
const FONT = 12.5;
const GROUND = 286;

type Tone = 'ok' | 'alert';
const toneColor = (tone: Tone) => (tone === 'ok' ? SIGNAL : ALERT);

function Plate({ x, y, text, tone = 'ok', filled = false }: { x: number; y: number; text: string; tone?: Tone; filled?: boolean }) {
  const color = toneColor(tone);
  return (
    <g>
      <rect x={x} y={y} width={text.length * CHAR + 12} height={19} rx={4} fill={filled ? color : HULL} stroke={color} strokeOpacity={filled ? 1 : 0.4} />
      <text x={x + 6} y={y + 13.5} fontSize={FONT} fontFamily={MONO} fontWeight={600} fill={filled ? HULL : color}>
        {text}
      </text>
    </g>
  );
}

/** Temperature sensor: a puck with a probe. It measures one thing. */
function TempSensor({ x, y, tone = 'ok' }: { x: number; y: number; tone?: Tone }) {
  const color = toneColor(tone);
  return (
    <g>
      <circle cx={x} cy={y} r={11} fill="none" stroke={color} strokeWidth={1.5} className="pulse-ring" />
      <path d={`M${x},${y + 8} V${y + 19}`} stroke={color} strokeWidth={2} />
      <circle cx={x} cy={y + 20} r={2.5} fill={color} />
      <circle cx={x} cy={y} r={8} fill={HULL} stroke={color} strokeWidth={2} />
      <circle cx={x} cy={y} r={2.5} fill={color} />
    </g>
  );
}

/** Environmental sensor: a box with an antenna. It also reports signal strength and location. */
function EnvSensor({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={11} fill="none" stroke={SIGNAL} strokeWidth={1.5} className="pulse-ring" />
      <path d={`M${x + 4},${y - 7} V${y - 17}`} stroke={SIGNAL} strokeWidth={2} />
      <rect x={x - 7} y={y - 7} width={14} height={14} rx={2} fill={HULL} stroke={SIGNAL} strokeWidth={2} />
      <rect x={x - 2.5} y={y - 2.5} width={5} height={5} fill={SIGNAL} />
    </g>
  );
}

function Gateway({ x, name }: { x: number; name: string }) {
  return (
    <g>
      <path d={`M${x - 14},92 a20,20 0 0 0 28,0 M${x - 22},98 a30,30 0 0 0 44,0`} fill="none" stroke={SIGNAL} strokeOpacity={0.5} />
      <rect x={x - 10} y={72} width={20} height={12} fill={HULL} stroke="var(--scene-ink)" strokeWidth={1.5} />
      <text x={x + 15} y={82} fontSize={11} fontFamily={MONO} fill="rgb(var(--ink-rgb) / 0.7)">
        {name}
      </text>
    </g>
  );
}

const range = (from: number, to: number, step: number) =>
  Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);

/** Everything that does not move. Memoised so the clock only redraws what changes. */
const Building = memo(function Building() {
  return (
    <g>
      {/* Ground */}
      <path d={range(0, 800, 16).map((x) => `M${x},294 l8,-8`).join(' ')} stroke={GHOST} />
      <path d={`M0,${GROUND} H800`} stroke={LINE} />

      {/* Shell */}
      <path d="M20,54 H780" stroke={FAINT} />
      <path d={`M28,${GROUND} V62 H772 V150`} fill="none" stroke={LINE} strokeWidth={1.25} />

      {/* Dry store racking */}
      <g stroke={LINE} strokeWidth={1.25} fill="none">
        <path d={`M52,166 V${GROUND} M132,166 V${GROUND} M52,166 H132 M52,206 H132 M52,246 H132`} />
        <rect x={60} y={182} width={26} height={24} />
        <rect x={94} y={188} width={30} height={18} />
        <rect x={58} y={218} width={34} height={28} />
        <rect x={100} y={226} width={24} height={20} />
        <rect x={60} y={258} width={28} height={28} />
        <rect x={96} y={264} width={30} height={22} />
      </g>

      {/* Cold room: an insulated envelope, drawn as a double wall */}
      <path d={`M236,${GROUND} V62 H548 V150`} fill="none" stroke={LINE} strokeWidth={1.25} />
      <path d={`M244,${GROUND} V70 H540 V150`} fill="none" stroke={LINE} strokeWidth={1.25} />
      <path
        d={[
          ...range(70, 274, 12).map((y) => `M236,${y + 8} L244,${y}`),
          ...range(244, 532, 12).map((x) => `M${x},70 L${x + 8},62`),
          ...range(70, 138, 12).map((y) => `M540,${y + 8} L548,${y}`),
        ].join(' ')}
        stroke={FAINT}
      />
      <rect x={535} y={143} width={18} height={8} fill={BODY} stroke={LINE} />

      {/* Evaporator and the cold air falling from it */}
      <g stroke={LINE} strokeWidth={1.25} fill={BODY}>
        <rect x={256} y={70} width={70} height={24} />
        <circle cx={276} cy={82} r={8} />
        <circle cx={306} cy={82} r={8} />
      </g>
      {[276, 306].map((cx) => (
        <path key={cx} className="fan-spin" d={`M${cx - 6},82 H${cx + 6} M${cx},76 V88`} stroke={LINE} strokeWidth={1.25} />
      ))}
      {[268, 291, 314].map((x) => (
        <path key={x} className="dash-flow" d={`M${x},100 V132`} stroke={SIGNAL} strokeOpacity={0.5} strokeDasharray="2 6" />
      ))}

      {/* Cold room shelving */}
      <g stroke={LINE} strokeWidth={1.25} fill="none">
        <path d={`M262,184 V${GROUND} M372,184 V${GROUND} M262,184 H372 M262,218 H372 M262,252 H372`} />
        <rect x={270} y={196} width={30} height={22} />
        <rect x={308} y={200} width={24} height={18} />
        <rect x={338} y={194} width={26} height={24} />
        <rect x={272} y={230} width={38} height={22} />
        <rect x={320} y={234} width={40} height={18} />
        <rect x={270} y={262} width={28} height={24} />
        <rect x={306} y={266} width={34} height={20} />
      </g>

      {/* Dock and the waiting trailer */}
      <g stroke={LINE} strokeWidth={1.25} fill={BODY}>
        <rect x={708} y={168} width={110} height={104} />
        <path d="M708,196 H800 M708,244 H800" fill="none" stroke={FAINT} />
        <circle cx={744} cy={276} r={10} />
        <circle cx={744} cy={276} r={3} fill="none" />
        <rect x={696} y={262} width={12} height={24} />
      </g>

      {/* Room names, under the floor line */}
      <g fontSize={11} fontFamily={MONO} fill="rgb(var(--ink-rgb) / 0.45)" textAnchor="middle">
        <text x={132} y={302}>dry store</text>
        <text x={392} y={302}>cold room</text>
        <text x={640} y={302}>dock</text>
      </g>

      <Gateway x={GATEWAYS.dry} name="GW-1" />
      <Gateway x={GATEWAYS.cold} name="GW-2" />
      <Gateway x={GATEWAYS.dock} name="GW-3" />
    </g>
  );
});

/* ───────── Trace ───────── */

const PLOT = { x0: 60, x1: 690, top: 336, bottom: 456, max: 16, window: 12, step: 0.25 };
const py = (v: number) => PLOT.bottom - (Math.min(PLOT.max, Math.max(0, v)) / PLOT.max) * (PLOT.bottom - PLOT.top);
const px = (age: number) => PLOT.x1 - (age / PLOT.window) * (PLOT.x1 - PLOT.x0);

/**
 * Builds an SVG path of `value` over the visible window. With `thisLoopOnly`
 * the line starts where the current loop did, for a series (the pallet) that
 * begins again each time.
 */
function trace(now: number, value: (t: number) => number, thisLoopOnly = false) {
  const oldest = thisLoopOnly ? Math.min(PLOT.window, wrap(now)) : PLOT.window;
  let d = '';
  for (let age = Math.floor(oldest / PLOT.step) * PLOT.step; age >= 0; age -= PLOT.step) {
    d += `${d ? 'L' : 'M'}${px(age).toFixed(1)},${py(value(wrap(now - age))).toFixed(1)} `;
  }
  return d;
}

function Trace({ now }: { now: number }) {
  const t = wrap(now);
  const cold = coldRoom(t);
  const load = pallet(t).temp;
  const hot = cold >= LIMIT;
  const coldPath = trace(now, coldRoom);
  const headY = py(cold);
  const loadY = py(load);
  // Vertical time rules that travel with the data, one every two seconds.
  const rules = range(0, PLOT.window, 2).map((k) => px(k + (now % 2)));

  return (
    <g>
      <defs>
        <clipPath id="trace-over-limit">
          <rect x={PLOT.x0} y={PLOT.top - 6} width={PLOT.x1 - PLOT.x0 + 8} height={py(LIMIT) - PLOT.top + 6} />
        </clipPath>
      </defs>
      <path d="M0,310 H800" stroke={FAINT} />

      {/* Legend */}
      <g fontSize={11.5} fontFamily={MONO} fill="rgb(var(--ink-rgb) / 0.75)">
        <path d="M60,322 H82" stroke={SIGNAL} strokeWidth={2} />
        <text x={90} y={326}>T-01 cold room</text>
        <path d="M224,322 H246" stroke="rgb(var(--ink-rgb) / 0.6)" strokeWidth={1.5} strokeDasharray="4 4" />
        <text x={254} y={326}>E-02 on pallet</text>
        <path d="M388,322 H410" stroke={ALERT} strokeWidth={1.5} strokeDasharray="6 4" />
        <text x={418} y={326}>limit {fmt(LIMIT)}</text>
      </g>

      {/* Plot */}
      <rect x={PLOT.x0} y={py(LIMIT)} width={PLOT.x1 - PLOT.x0} height={py(2) - py(LIMIT)} fill={SIGNAL} fillOpacity={0.06} />
      {rules.map((x, i) => x >= PLOT.x0 && <path key={i} d={`M${x.toFixed(1)},${PLOT.top} V${PLOT.bottom}`} stroke={GHOST} />)}
      {[0, 4, 8, 12, 16].map((v) => (
        <g key={v}>
          <path d={`M${PLOT.x0},${py(v)} H${PLOT.x1}`} stroke={v === 0 ? FAINT : GHOST} />
          <text x={PLOT.x0 - 8} y={py(v) + 4} textAnchor="end" fontSize={11} fontFamily={MONO} fill="rgb(var(--ink-rgb) / 0.45)">
            {v}°
          </text>
        </g>
      ))}
      <path d={`M${PLOT.x0},${py(LIMIT)} H${PLOT.x1}`} stroke={ALERT} strokeWidth={1.25} strokeDasharray="6 4" />

      <path d={trace(now, (s) => pallet(s).temp, true)} fill="none" stroke="rgb(var(--ink-rgb) / 0.6)" strokeWidth={1.5} strokeDasharray="4 4" />
      <path d={coldPath} fill="none" stroke={SIGNAL} strokeWidth={2.25} strokeLinejoin="round" />
      <path d={coldPath} fill="none" stroke={ALERT} strokeWidth={2.25} strokeLinejoin="round" clipPath="url(#trace-over-limit)" />

      {/* Heads: where each series is now */}
      {Math.abs(loadY - headY) > 18 && (
        <g>
          <circle cx={PLOT.x1} cy={loadY} r={3} fill="rgb(var(--ink-rgb) / 0.8)" />
          <text x={PLOT.x1 + 12} y={loadY + 4} fontSize={11.5} fontFamily={MONO} fill="rgb(var(--ink-rgb) / 0.75)">
            E-02 {fmt(load)}
          </text>
        </g>
      )}
      <circle cx={PLOT.x1} cy={headY} r={9} fill="none" stroke={hot ? ALERT : SIGNAL} strokeWidth={1.5} className="pulse-ring" />
      <circle cx={PLOT.x1} cy={headY} r={4.5} fill={hot ? ALERT : SIGNAL} />
      <text x={PLOT.x1 + 12} y={headY + 7} fontSize={20} fontFamily={MONO} fontWeight={700} fill={hot ? ALERT : 'var(--scene-ink)'}>
        {fmt(cold)}
      </text>
    </g>
  );
}

/* ───────── Scene ───────── */

/** Runs the loop clock while the scene is on screen. Returns seconds since it started. */
function useLoopClock(ref: React.RefObject<SVGSVGElement | null>, delay: number, still: boolean) {
  const [now, setNow] = useState(still ? 11 : 0);

  useEffect(() => {
    if (still) return;
    let frame = 0;
    let last = 0;
    let elapsed = -delay;
    let visible = true;

    const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting), { threshold: 0.1 });
    if (ref.current) io.observe(ref.current);

    const tick = (time: number) => {
      frame = requestAnimationFrame(tick);
      const dt = last ? Math.min(0.1, (time - last) / 1000) : 0;
      last = time;
      if (!visible || document.hidden) return;
      elapsed += dt;
      // Redraw about 30 times a second: smooth enough, and half the work of every frame.
      setNow((prev) => (elapsed - prev > 0.032 || elapsed < prev ? Math.max(0, elapsed) : prev));
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
    };
  }, [ref, delay, still]);

  return now;
}

export default function ClimateScene({
  boot = false,
  onAlert,
  className,
}: {
  /** Play the one-off scan-in reveal and hold the story back until it finishes. */
  boot?: boolean;
  /** Called when the cold room crosses its limit, and again when it recovers. */
  onAlert?: (alert: boolean) => void;
  className?: string;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const reduced = useReducedMotion();
  const now = useLoopClock(ref, boot ? 1 : 0, Boolean(reduced));

  const t = wrap(now);
  // Numbers on screen change twice a second, so they can be read.
  const tq = Math.floor(t * 2) / 2;

  const opening = door(t);
  const openFor = doorOpenFor(t);
  const cold = coldRoom(tq);
  const hot = coldRoom(t) >= LIMIT;
  const load = pallet(t);
  const loadNow = pallet(tq);
  const dry = dryStore(tq);
  const warmth = Math.min(1, Math.max(0, (coldRoom(t) - 6) / 2.6));

  useEffect(() => {
    onAlert?.(hot);
  }, [hot, onAlert]);

  const sensorX = load.x + 11;
  const sensorY = GROUND - 35;

  return (
    <svg
      ref={ref}
      viewBox="0 0 800 480"
      className={className}
      role="img"
      aria-label="Illustration of a cold store in section. A temperature sensor in the cold room and an environmental sensor on a pallet report through gateways. A chart below shows the cold room temperature rising past its limit while the door is open."
    >
      <rect width={800} height={480} fill="var(--scene-bg)" />

      {/* The cold room's air: cyan while it is cold, warming to amber */}
      <rect x={244} y={70} width={296} height={GROUND - 70} fill={SIGNAL} fillOpacity={0.08 * (1 - warmth)} />
      <rect x={244} y={70} width={296} height={GROUND - 70} fill={ALERT} fillOpacity={0.14 * warmth} />

      <Building />

      {/* Roller door between cold room and dock */}
      <rect x={540} y={150} width={8} height={136 - 116 * opening} fill={BODY} stroke="var(--scene-ink)" strokeWidth={1.25} />
      <g className="fade-state" style={{ opacity: openFor !== null ? 1 : 0 }}>
        <Plate x={556} y={128} text={`door open ${openFor ?? 0} s`} tone={hot ? 'alert' : 'ok'} />
      </g>

      {/* Telemetry links: each sensor to the gateway that hears it */}
      <g fill="none" strokeDasharray="3 7" strokeOpacity={0.55}>
        <path className="dash-flow" d={`M196,121 L${GATEWAYS.dry},84`} stroke={SIGNAL} />
        <path className="dash-flow" d={`M452,120 L${GATEWAYS.cold},84`} stroke={hot ? ALERT : SIGNAL} />
        <path
          className="dash-flow"
          d={`M${sensorX + 4},${sensorY - 17} L${load.gatewayX},84`}
          stroke={SIGNAL}
          strokeOpacity={0.55 * load.opacity}
        />
      </g>

      {/* E-05: environmental sensor fixed in the dry store */}
      <EnvSensor x={196} y={128} />
      <Plate x={58} y={100} text="E-05" filled />
      <Plate x={58} y={120} text={`${fmt(dry.temp)}  ${dry.rssi} dBm`} />
      <Plate x={58} y={140} text="dry store" />

      {/* T-01: temperature sensor fixed in the cold room */}
      <TempSensor x={452} y={128} tone={hot ? 'alert' : 'ok'} />
      <Plate x={346.5} y={118} text="T-01" tone={hot ? 'alert' : 'ok'} filled />
      <Plate x={388.5} y={118} text={fmt(cold)} tone={hot ? 'alert' : 'ok'} />
      <g className="fade-state" style={{ opacity: hot ? 1 : 0 }}>
        <Plate x={346.5} y={138} text="above limit" tone="alert" />
      </g>

      {/* E-02: environmental sensor on the pallet, reporting as it moves */}
      <g opacity={load.opacity}>
        <g transform={`translate(${load.x.toFixed(1)}, ${GROUND})`}>
          <g stroke={LINE} strokeWidth={1.25} fill={BODY}>
            <path d="M-26,-6 H26 V0 H16 V-3 H5 V0 H-5 V-3 H-16 V0 H-26 Z" />
            <rect x={-22} y={-46} width={44} height={40} />
            <path d="M-22,-26 H22 M0,-46 V-6" fill="none" stroke={FAINT} />
          </g>
        </g>
        <EnvSensor x={sensorX} y={sensorY} />
        <Plate x={load.x - 62} y={GROUND - 112} text="E-02" filled />
        <Plate x={load.x - 62} y={GROUND - 92} text={`${fmt(loadNow.temp)}  ${loadNow.rssi} dBm`} />
        <Plate x={load.x - 62} y={GROUND - 72} text={load.zone} />
      </g>

      <Trace now={now} />

      {boot && (
        <>
          <rect className="feed-cover" x={0} y={0} width={800} height={480} fill={HULL} />
          <rect className="feed-scanline" x={-3} y={0} width={3} height={480} fill={SIGNAL} />
        </>
      )}
    </svg>
  );
}

export { PERIOD as CLIMATE_LOOP_SECONDS };
