import type { CSSProperties } from 'react';
import type { ScenarioId } from '@/content/scenarios';

/**
 * The factory floor as a camera sees it, drawn in SVG, with a detection
 * overlay that changes per scenario. Purely presentational: the parent
 * decides which scenario is active.
 */

const SIGNAL = 'var(--c-signal)';
const ALERT = 'var(--c-alert)';
const HULL = 'var(--scene-bg)';
const BODY = 'var(--scene-body)';
const LINE = 'rgb(var(--ink-rgb) / 0.5)';
const FAINT = 'rgb(var(--ink-rgb) / 0.16)';
const GHOST = 'rgb(var(--ink-rgb) / 0.07)';
const MONO = 'var(--font-jetbrains), ui-monospace, monospace';

const CHAR = 7.5; // advance width of the mono face at 12.5px
const FONT = 12.5;

type Tone = 'ok' | 'alert';
const toneColor = (tone: Tone) => (tone === 'ok' ? SIGNAL : ALERT);
const delay = (s: number): CSSProperties => ({ animationDelay: `${s}s` });

function Plate({
  x,
  y,
  text,
  tone = 'ok',
  filled = true,
  at = 0,
}: {
  x: number;
  y: number;
  text: string;
  tone?: Tone;
  filled?: boolean;
  at?: number;
}) {
  const color = toneColor(tone);
  const w = text.length * CHAR + 12;
  return (
    <g className="det-pop" style={delay(at)}>
      <rect
        x={x}
        y={y}
        width={w}
        height={19} rx={4}
        fill={filled ? color : HULL}
        stroke={color}
        strokeOpacity={filled ? 1 : 0.4}
        strokeWidth={1}
      />
      <text
        x={x + 6}
        y={y + 13.5}
        fontSize={FONT}
        fontFamily={MONO}
        fontWeight={600}
        fill={filled ? HULL : color}
      >
        {text}
      </text>
    </g>
  );
}

function Det({
  x,
  y,
  w,
  h,
  tone = 'ok',
  label,
  status,
  at = 0,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  tone?: Tone;
  label: string;
  status?: string;
  at?: number;
}) {
  const color = toneColor(tone);
  const c = 9;
  const corners = [
    `M${x},${y + c} V${y} H${x + c}`,
    `M${x + w - c},${y} H${x + w} V${y + c}`,
    `M${x + w},${y + h - c} V${y + h} H${x + w - c}`,
    `M${x + c},${y + h} H${x} V${y + h - c}`,
  ].join(' ');
  return (
    <g>
      <rect
        className="det-box"
        pathLength={1}
        x={x}
        y={y}
        width={w}
        height={h}
        fill="none"
        stroke={color}
        strokeWidth={1.25}
        style={delay(at)}
      />
      <path
        className="det-fade"
        d={corners}
        fill="none"
        stroke={color}
        strokeWidth={3}
        style={delay(at + 0.3)}
      />
      <Plate x={x - 0.6} y={y - 20} text={label} tone={tone} at={at + 0.35} />
      {status && (
        <Plate x={x - 0.6} y={y + h + 2} text={status} tone={tone} filled={false} at={at + 0.6} />
      )}
    </g>
  );
}

function Worker({
  helmet = true,
  vest = true,
  walking = false,
  tag = false,
}: {
  helmet?: boolean;
  vest?: boolean;
  walking?: boolean;
  /** Show the worker tag worn on the chest. */
  tag?: boolean;
}) {
  const legs = walking
    ? 'M-13,-80 L13,-80 L24,0 L13,0 L2,-54 L-11,0 L-22,0 Z'
    : 'M-13,-80 L13,-80 L14,0 L4,0 L0,-56 L-4,0 L-14,0 Z';
  return (
    <g stroke="rgb(var(--ink-rgb) / 0.82)" strokeWidth={1.75} strokeLinejoin="round" fill={BODY}>
      <path d={legs} />
      <path d="M-17,-128 L-26,-96 L-21,-72 M17,-128 L26,-96 L21,-72" fill="none" strokeLinecap="round" />
      <path d="M-13,-134 H13 Q18,-134 17.5,-128 L14,-80 H-14 L-17.5,-128 Q-18,-134 -13,-134 Z" />
      {vest && (
        <path
          d="M-12,-134 L0,-108 L12,-134 M-15,-96 H15"
          fill="none"
          stroke="rgb(var(--ink-rgb) / 0.82)"
          strokeWidth={3}
        />
      )}
      <circle cx={0} cy={-148} r={11.5} />
      {helmet && (
        <path
          d="M-13.5,-149 A13.5,13.5 0 0 1 13.5,-149 H17 V-146 H-17 V-149 Z"
          fill="rgb(var(--ink-rgb) / 0.9)"
          stroke="none"
        />
      )}
      {tag && (
        <g className="det-fade">
          <circle cx={8} cy={-116} r={7} fill="none" stroke={SIGNAL} strokeWidth={1.5} className="pulse-ring" />
          <rect x={4} y={-122} width={8} height={12} fill={SIGNAL} stroke={HULL} strokeWidth={1} />
        </g>
      )}
    </g>
  );
}

/** A two-line readout for a tag: its id, then what it is reporting. */
function TagReadout({
  x,
  y,
  id,
  value,
  tone = 'ok',
  at = 0,
}: {
  x: number;
  y: number;
  id: string;
  value: string;
  tone?: Tone;
  at?: number;
}) {
  return (
    <g>
      <Plate x={x} y={y} text={id} tone={tone} at={at} />
      <Plate x={x} y={y + 20} text={value} tone={tone} filled={false} at={at + 0.2} />
    </g>
  );
}

const GATEWAYS = [110, 310, 510, 710];

const BELT_ITEMS = [0, 1, 2, 3, 4, 5, 6];
const FLOOR_RAYS = [-260, -95, 70, 235, 400, 565, 730, 895, 1060];
const ZONE = '610,335 792,335 800,472 598,472';

const SOP_STEPS: { text: string; state: 'ok' | 'skipped' | 'next' }[] = [
  { text: 'Scan part', state: 'ok' },
  { text: 'Fit gasket', state: 'ok' },
  { text: 'Torque bolts', state: 'ok' },
  { text: 'Visual check', state: 'ok' },
  { text: 'Apply label', state: 'skipped' },
  { text: 'Pack', state: 'next' },
];

export default function FloorScene({
  scenario,
  boot = false,
  className,
}: {
  scenario: ScenarioId;
  /** Play the one-off scan-in reveal and hold detections back until it finishes. */
  boot?: boolean;
  className?: string;
}) {
  const t0 = boot ? 1.05 : 0;
  const w3x = scenario === 'zones' ? 722 : 545;

  return (
    <svg
      viewBox="0 0 800 480"
      className={className}
      role="img"
      aria-label="Illustration of a factory line with an overlay showing tracked tags, gateways and detections on people, stations and zones."
    >
      <defs>
        <clipPath id="belt-clip">
          <rect x={150} y={236} width={320} height={28} />
        </clipPath>
        <radialGradient id="heat-ok">
          <stop offset="0" stopColor={SIGNAL} stopOpacity={0.5} />
          <stop offset="1" stopColor={SIGNAL} stopOpacity={0} />
        </radialGradient>
        <radialGradient id="heat-alert">
          <stop offset="0" stopColor={ALERT} stopOpacity={0.6} />
          <stop offset="1" stopColor={ALERT} stopOpacity={0} />
        </radialGradient>
        <pattern id="zone-hatch" width={12} height={12} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1={0} y1={0} x2={0} y2={12} stroke={ALERT} strokeWidth={3} strokeOpacity={0.35} />
        </pattern>
      </defs>

      <g>
        {/* ── Room ── */}
        <rect width={800} height={480} fill="var(--scene-bg)" />
        <rect y={300} width={800} height={180} fill="var(--scene-floor)" />
        {FLOOR_RAYS.map((xb) => (
          <line key={xb} x1={400 + (xb - 400) * 0.56} y1={300} x2={xb} y2={480} stroke={GHOST} />
        ))}
        {[300, 326, 366, 424].map((y) => (
          <line key={y} x1={0} y1={y} x2={800} y2={y} stroke={y === 300 ? FAINT : GHOST} />
        ))}

        {/* Roof truss and lamps */}
        <g stroke={FAINT} fill="none">
          <path d="M0,16 H800 M0,42 H800" />
          <path d="M0,42 L40,16 L80,42 L120,16 L160,42 L200,16 L240,42 L280,16 L320,42 L360,16 L400,42 L440,16 L480,42 L520,16 L560,42 L600,16 L640,42 L680,16 L720,42 L760,16 L800,42" />
          {[200, 400, 620].map((x) => (
            <g key={x}>
              <path d={`M${x},42 V72 M${x - 16},84 L${x - 8},72 H${x + 8} L${x + 16},84 Z`} />
              <path d={`M${x - 16},84 L${x - 70},300 H${x + 70} L${x + 16},84`} stroke="none" fill="rgb(var(--ink-rgb) / 0.025)" />
            </g>
          ))}
        </g>

        {/* Storage rack */}
        <g stroke={LINE} fill="none" strokeWidth={1.25}>
          <path d="M28,140 V300 M128,140 V300 M28,140 H128 M28,192 H128 M28,246 H128" />
          <path d="M28,140 L128,192 M128,140 L28,192" stroke={GHOST} />
          <rect x={38} y={164} width={30} height={28} />
          <rect x={76} y={172} width={38} height={20} />
          <rect x={40} y={212} width={44} height={34} />
          <rect x={92} y={222} width={26} height={24} />
          <rect x={36} y={266} width={34} height={34} />
          <rect x={78} y={274} width={40} height={26} />
        </g>

        {/* Conveyor */}
        <g>
          <g clipPath="url(#belt-clip)">
            <g className="belt-item">
              {BELT_ITEMS.map((i) => (
                <rect
                  key={i}
                  x={-170 + i * 106.67}
                  y={246}
                  width={20}
                  height={16}
                  fill={BODY}
                  stroke={LINE}
                  strokeWidth={1.25}
                />
              ))}
            </g>
          </g>
          <rect x={150} y={262} width={320} height={12} fill={BODY} stroke={LINE} strokeWidth={1.25} />
          {Array.from({ length: 16 }, (_, i) => (
            <circle key={i} cx={160 + i * 20} cy={268} r={3} fill="none" stroke={FAINT} />
          ))}
          <path d="M168,274 V300 M176,274 V300 M306,274 V300 M314,274 V300 M446,274 V300 M454,274 V300" stroke={LINE} strokeWidth={1.25} />
        </g>

        {/* Machine */}
        <g stroke={LINE} strokeWidth={1.25} fill={BODY}>
          <rect x={470} y={150} width={130} height={150} />
          <rect x={488} y={174} width={74} height={52} fill="var(--scene-floor-2)" />
          <path d="M488,244 H582 M488,256 H582 M488,268 H540" fill="none" stroke={FAINT} />
          <rect x={470} y={238} width={14} height={36} fill="var(--scene-bg)" />
          <path d="M586,150 V128" fill="none" />
          <rect x={581} y={116} width={10} height={12} fill={SIGNAL} stroke="none" className="blink" />
          <rect x={581} y={128} width={10} height={8} fill="none" />
        </g>

        {/* Robot cell */}
        <g stroke={FAINT} fill="none">
          <path d="M620,226 V335 M790,226 V335 M620,240 H790 M620,286 H790" />
        </g>
        <g stroke={LINE} strokeWidth={1.25} fill={BODY}>
          <rect x={688} y={286} width={44} height={49} />
          <path d="M710,286 L698,214 L752,176 L772,206" fill="none" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" stroke="rgb(var(--ink-rgb) / 0.3)" />
          <circle cx={710} cy={286} r={7} />
          <circle cx={698} cy={214} r={6} />
          <circle cx={752} cy={176} r={5} />
          <path d="M766,202 L776,218 M778,198 L788,214" fill="none" strokeLinecap="round" />
        </g>
        <polygon points={ZONE} fill="none" stroke="rgb(var(--ink-rgb) / 0.28)" strokeWidth={2} strokeDasharray="10 7" />
        <text x={700} y={458} textAnchor="middle" fontSize={15} fontFamily={MONO} fill="rgb(var(--ink-rgb) / 0.22)" letterSpacing={2}>
          ZONE B
        </text>
      </g>

      {/* ── Scenario layers under the people ── */}
      {scenario === 'tags' && (
        <g key="tags-under">
          {/* Gateways on the roof truss, and each tag's link to the nearest one */}
          <g className="det-fade" style={delay(t0 + 0.5)} fill="none" stroke={SIGNAL} strokeOpacity={0.45} strokeDasharray="3 7">
            <path className="dash-flow" d="M62,229 L110,58" />
            <path className="dash-flow" d="M223,302 L310,58" />
            <path className="dash-flow" d="M393,308 L310,58" />
            <path className="dash-flow" d="M553,324 L510,58" />
            <path className="dash-flow" d="M482,160 L510,58" stroke={ALERT} strokeOpacity={0.7} />
          </g>
          {GATEWAYS.map((x, i) => (
            <g key={x} className="det-pop" style={delay(t0 + 0.1 + i * 0.1)}>
              <path d={`M${x - 16},66 a22,22 0 0 0 32,0 M${x - 24},72 a32,32 0 0 0 48,0`} fill="none" stroke={SIGNAL} strokeOpacity={0.6} />
              <rect x={x - 10} y={44} width={20} height={12} fill={HULL} stroke="var(--scene-ink)" strokeWidth={1.5} />
              <path d={`M${x},44 v-8`} stroke="var(--scene-ink)" strokeWidth={1.5} />
              <text x={x + 16} y={54} fontSize={11} fontFamily={MONO} fill="rgb(var(--ink-rgb) / 0.75)">
                {`GW-${i + 1}`}
              </text>
            </g>
          ))}
        </g>
      )}

      {scenario === 'flow' && (
        <g key="flow-under">
          <ellipse className="det-fade" cx={215} cy={420} rx={86} ry={28} fill="url(#heat-ok)" style={delay(t0)} />
          <ellipse className="det-fade" cx={545} cy={442} rx={70} ry={22} fill="url(#heat-ok)" style={delay(t0 + 0.15)} />
          <ellipse className="det-fade" cx={385} cy={426} rx={118} ry={38} fill="url(#heat-alert)" style={delay(t0 + 0.4)} />
          <g className="det-fade" style={delay(t0 + 0.2)}>
            <path
              className="dash-flow"
              d="M84,318 L215,372 L385,378 L520,366"
              fill="none"
              stroke={SIGNAL}
              strokeWidth={1.5}
              strokeDasharray="6 10"
            />
          </g>
          <g className="det-fade" style={delay(t0 + 0.7)}>
            {[296, 318, 340].map((x) => (
              <rect key={x} x={x} y={246} width={20} height={16} fill={BODY} stroke={ALERT} strokeWidth={1.5} />
            ))}
          </g>
        </g>
      )}

      {scenario === 'zones' && (
        <g key="zones-under">
          <polygon className="det-fade" points={ZONE} fill="none" stroke={SIGNAL} strokeWidth={2} style={delay(t0 + 0.1)} />
          <g className="det-fade" style={delay(t0 + 1.5)}>
            <polygon points={ZONE} fill="url(#zone-hatch)" stroke={ALERT} strokeWidth={2.5} />
          </g>
        </g>
      )}

      {/* ── People ── */}
      <g style={{ transform: 'translate(215px, 418px)' }}>
        <Worker tag={scenario === 'tags'} />
        {scenario === 'ppe' && (
          <Det key="ppe" x={-30} y={-168} w={60} h={172} label="person 0.98" status="helmet ok / vest ok" at={t0 + 0.1} />
        )}
      </g>

      <g style={{ transform: 'translate(385px, 424px)' }}>
        <Worker tag={scenario === 'tags'} />
        {scenario === 'ppe' && (
          <Det key="ppe" x={-30} y={-168} w={60} h={172} label="person 0.97" status="helmet ok / vest ok" at={t0 + 0.35} />
        )}
      </g>

      <g
        style={{
          transform: `translate(${w3x}px, 440px)`,
          transition: 'transform 1.5s cubic-bezier(0.45, 0, 0.2, 1)',
        }}
      >
        <Worker helmet={scenario === 'tags'} walking tag={scenario === 'tags'} />
        {scenario === 'ppe' && (
          <Det key="ppe" x={-30} y={-168} w={60} h={172} tone="alert" label="person 0.96" status="helmet missing" at={t0 + 0.6} />
        )}
        {scenario === 'zones' && (
          <Det key="zones" x={-30} y={-168} w={60} h={172} tone="alert" label="person 0.95" status="unauthorised" at={t0 + 1.5} />
        )}
      </g>

      {/* ── Scenario layers over the people ── */}
      {scenario === 'tags' && (
        <g key="tags-over">
          {/* Asset tag on a crate in the rack */}
          <g className="det-fade" style={delay(t0 + 0.3)}>
            <circle cx={62} cy={229} r={7} fill="none" stroke={SIGNAL} strokeWidth={1.5} className="pulse-ring" />
            <rect x={57} y={224} width={10} height={10} fill={HULL} stroke={SIGNAL} strokeWidth={2} />
          </g>
          {/* Environmental sensor on the machine */}
          <g className="det-fade" style={delay(t0 + 1.1)}>
            <circle cx={482} cy={160} r={7} fill="none" stroke={ALERT} strokeWidth={1.5} className="pulse-ring" />
            <path d="M482,153 L489,166 H475 Z" fill={ALERT} />
          </g>
          <TagReadout x={30} y={92} id="asset tag A-207" value="rack 3  -64 dBm" at={t0 + 0.35} />
          <TagReadout x={156} y={206} id="worker tag W-014" value="zone A  -58 dBm" at={t0 + 0.55} />
          <TagReadout x={326} y={212} id="worker tag W-022" value="zone B  -61 dBm" at={t0 + 0.75} />
          <TagReadout x={486} y={228} id="worker tag W-031" value="aisle 2  -66 dBm" at={t0 + 0.95} />
          <TagReadout x={444} y={96} id="env sensor E-03" value="38.2°C  high" tone="alert" at={t0 + 1.2} />
        </g>
      )}

      {scenario === 'sop' && (
        <g key="sop-over">
          <Det x={338} y={236} w={94} h={50} label="station B" at={t0 + 0.1} />
          <path
            className="det-fade"
            d="M432,262 H486 V118 H520"
            fill="none"
            stroke={SIGNAL}
            strokeWidth={1}
            strokeDasharray="3 4"
            style={delay(t0 + 0.5)}
          />
          <g className="det-pop" style={delay(t0 + 0.55)}>
            <rect x={520} y={56} width={228} height={206} fill={HULL} fillOpacity={0.94} stroke="rgb(var(--ink-rgb) / 0.22)" />
            <rect x={520} y={56} width={228} height={30} fill={SIGNAL} />
            <text x={532} y={75.5} fontSize={FONT} fontFamily={MONO} fontWeight={600} fill={HULL}>
              SOP-114 gasket fit
            </text>
          </g>
          {SOP_STEPS.map((step, i) => {
            const y = 96 + i * 27;
            const color = step.state === 'ok' ? SIGNAL : step.state === 'skipped' ? ALERT : 'rgb(var(--ink-rgb) / 0.4)';
            return (
              <g key={step.text} className="det-pop" style={delay(t0 + 0.9 + i * 0.32)}>
                {step.state === 'skipped' && <rect x={521} y={y - 5} width={226} height={26} fill={ALERT} fillOpacity={0.14} />}
                {step.state === 'ok' && (
                  <path d={`M${534},${y + 8} l4,4 l8,-9`} fill="none" stroke={color} strokeWidth={2} />
                )}
                {step.state === 'skipped' && (
                  <path d={`M${540},${y + 1} v9 M${540},${y + 14} v1`} fill="none" stroke={color} strokeWidth={2.5} />
                )}
                {step.state === 'next' && <circle cx={540} cy={y + 8} r={4.5} fill="none" stroke={color} strokeWidth={1.5} />}
                <text x={556} y={y + 12.5} fontSize={FONT} fontFamily={MONO} fill={step.state === 'next' ? color : 'var(--scene-ink)'}>
                  {`${i + 1} ${step.text}`}
                </text>
                <text x={738} y={y + 12.5} textAnchor="end" fontSize={FONT} fontFamily={MONO} fill={color}>
                  {step.state}
                </text>
              </g>
            );
          })}
        </g>
      )}

      {scenario === 'zones' && (
        <g key="zones-over">
          <Plate x={598} y={308} text="zone B" filled={false} at={t0 + 0.2} />
          <Plate x={598} y={308} text="zone B" tone="alert" at={t0 + 1.5} />
          <g className="det-pop" style={delay(t0 + 1.95)}>
            <rect x={232} y={98} width={316} height={34} fill={ALERT} />
            <text x={390} y={120} textAnchor="middle" fontSize={13.5} fontFamily={MONO} fontWeight={700} fill={HULL}>
              ALERT  entry to zone B  security notified
            </text>
          </g>
        </g>
      )}

      {scenario === 'flow' && (
        <g key="flow-over">
          <path className="det-fade" d="M215,252 V232 M385,258 V206" stroke={LINE} strokeDasharray="2 3" style={delay(t0 + 0.6)} />
          <Plate x={150} y={212} text="station A steady" filled={false} at={t0 + 0.6} />
          <Plate x={306} y={186} text="station B waiting 4 min" tone="alert" at={t0 + 0.9} />
          <Plate x={496} y={250} text="aisle 2 moving" filled={false} at={t0 + 1.1} />
        </g>
      )}

      {boot && (
        <>
          <rect className="feed-cover" x={0} y={0} width={800} height={480} fill={HULL} />
          <rect className="feed-scanline" x={-3} y={0} width={3} height={480} fill={SIGNAL} />
        </>
      )}
    </svg>
  );
}
