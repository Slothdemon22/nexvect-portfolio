# Motion on nexvect.com

Motion here should feel like instruments coming online: precise, engineered, calm.
It should not feel like a template. No bouncy overshoot on text, no parallax on everything, no glows.

## Where things live

| What | File |
|---|---|
| Tokens (JS, for framer-motion) | `src/lib/motion.ts` |
| Tokens (CSS variables, for CSS animations) | `src/app/globals.css`, "Motion system" block |
| Shared primitives | `src/components/motion/*` |
| Live data: sensor simulation, clock, alert bus | `src/lib/sim.ts` |
| Route fade | `src/app/(site)/template.tsx` |

The JS and CSS tokens hold the same values. If you change one, change the other.

## Tokens

- **Easing:**
  - `--ease-out-expo` `cubic-bezier(0.16,1,0.3,1)` is the default for everything.
  - `--ease-in-out` `cubic-bezier(0.65,0,0.35,1)` is for camera moves and scrubbed sections.
  - `--ease-in` `cubic-bezier(0.7,0,0.84,0)` is for exits only.
- **Durations:** instant 120 ms, fast 200 ms, base 380 ms, slow 650 ms, reveal 900 ms.
- **Springs:** ui {400, 32}, card {220, 26}, camera {60, 18}.
- **Stagger:** tight 40 ms, base 80 ms, loose 120 ms.
- **Distances:** text rises 12 px and cards rise 20 px, never more. On phones every rise is 8 px.

No magic numbers in components. Take every value from the tokens.

## Primitives

| Primitive | Does |
|---|---|
| `RevealScope` | One view check for a whole block. Everything inside reveals off it with its own delay, so the order is always the same. `Section` is one. |
| `Reveal` | Fades and rises once at about 25% in view (or when its scope fires). With `stagger`, its direct children reveal in order instead. Props: `as`, `delay`, `stagger`, `distance`, `self`. |
| `LineReveal` | Headings. Measures the browser's own line breaks (so `text-wrap: balance` still decides them), then each line rises out of a mask. It re-measures on resize and after fonts load, and stays one real heading element. |
| `Eyebrow` | Section labels. The short line draws left to right, then the label fades in. |
| `DrawLine` | Dividers and borders draw in, left to right or top to bottom (`vertical`). |
| `RollingNumber` | Odometer digits. Only the digits that changed roll. Uses tabular figures and handles decimals, minus signs and units. |
| `SignalPath` / `Packet` | A dashed path with flowing dashes, and a packet with a short trail that moves along it, either controlled by progress (0 to 1) or on a loop. Tones: ok, alert, neutral. |
| `Ripple` | Rings growing from a point (gateway pulses, pings). Props: `count`, `interval`. |
| `Sparkline` | Draws on enter, then shifts left one step per new point. |
| `useShown`, `useLoopActive` | The two hooks behind the primitives: "should this show its revealed state" and "should this loop run". |

Inside a `Section`, the header follows the section's scope. Anything further down (grids, panels) passes `self`, so it reveals when it is itself in view.

## Base reveal order (every section)

1. The eyebrow line draws.
2. The heading's lines rise, 80 ms apart, starting at 120 ms.
3. The lead fades up 80 ms after the heading's second line.
4. Links and buttons fade up 160 ms after the heading's second line.

Grids stagger at "base", left to right then down. Dividers draw as they enter.
Nothing animates again on the way back up. The exception is scrubbed sections, like How it works.

## Page load

1. The hero copy plays first: label, headline lines, paragraph, buttons.
2. The stage boots at 550 ms.
3. The readings strip slides in at 900 ms.

Everything is interactive by 1.4 s. Nothing below the fold animates on load.
On a route change, only the main content fades (200 ms). The header stays put.

## Rules

- Animate only transform, opacity, clip-path and stroke-dashoffset. Don't animate width, height, top or left, except where it is explicitly needed (accordion height).
- Every looping animation pauses when it is off screen and when the tab is hidden (`useLoopActive`, or the section's own IntersectionObserver).
- Reduced motion (`prefers-reduced-motion`):
  - Every reveal shows its final state at once.
  - Loops stop.
  - Scrubbed sections render their end state.
  - The sim keeps updating values, as plain text swaps.
  - This is built into the primitives' CSS, so a section that uses them gets it for free.
- Mobile:
  - Reveals are the same, with shorter distances (8 px).
  - No pointer parallax.
  - No hover-only meaning: anything shown on hover must also be reachable by tap, or visible by default.
- Performance:
  - Target 60 fps on a mid-range laptop and a three-year-old phone.
  - Keep main-thread work per frame small.
  - The sim has one clock. Each canvas or SVG scene has one requestAnimationFrame loop.
  - Reveals are CSS transitions switched by one attribute, so there is no per-frame JavaScript.
- Colours: respect the theme CSS variables. Any canvas or SVG reads its colours from them, so it follows the theme when it changes.
- Without JavaScript, a `<noscript>` style shows everything in its final state.

## Global UI

- **Header:**
  - Transparent at the top. After 24 px of scroll it gets a solid background and a hairline border (fast).
  - A fast scroll down hides it. Any scroll up brings it back (ui spring).
  - It never hides while a menu is open or focus is inside it.
- **Nav dropdowns:**
  - The panel fades, drops 6 px and scales 0.98 to 1. Items follow with the tight stagger. The chevron turns 180°.
  - Hover intent: 80 ms to open, 150 ms to close.
- **Buttons:**
  - Primary: darkens on hover, any arrow slides 3 px, and it presses to 0.97.
  - Outline: the border darkens and a fill sweeps in from the left.
- **Text links with an arrow:** the underline draws left to right on hover, and the arrow slides 4 px.
- **Focus rings:** they fade in fast and never animate away while focused.

## The live data (`src/lib/sim.ts`)

- **Sensors:** T-01 cold room, T-02 freezer, T-03 chiller 1, T-05 chiller 2 (always above its limit), E-02 prep room, E-03 line 2 machine, E-04 dock, E-05 dry store, E-06 loading bay.
- **Gateways:** GW-1 to GW-4.
- **Scripted events, in turn:** dock (E-04), cold room door left open (T-01), loading bay (E-06), machine running hot (E-03), chiller 1 (T-03).
- **Alert bus:** every limit crossing sends `alert:start` and `alert:end` with the sensor id (`onAlert`, `useAlerts`).
- **Clock:** one clock that stops while the tab is hidden. Components subscribe per sensor (`useReading`).
- **Drivers:** while the hero film is on screen, it drives T-01 and E-03 with `drive()`. Scripted events leave those two to the film.
