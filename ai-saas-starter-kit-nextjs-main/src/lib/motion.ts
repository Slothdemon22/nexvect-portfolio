/* Motion tokens. The one place timing lives.

   Every component takes its easing, durations, springs, staggers and
   distances from here (framer-motion), or from the matching CSS variables in
   globals.css (CSS animations). The two are kept identical by hand: if you
   change a value here, change it there too. MOTION.md has the rules. */

/** Cubic-bezier control points, for framer-motion `ease`. */
export const ease = {
  /** Default for everything that enters or responds. */
  outExpo: [0.16, 1, 0.3, 1],
  /** Camera moves and scrubbed sections. */
  inOut: [0.65, 0, 0.35, 1],
  /** Exits only. */
  in: [0.7, 0, 0.84, 0],
} as const satisfies Record<string, [number, number, number, number]>;

/** Durations in seconds (framer-motion). */
export const dur = {
  instant: 0.12,
  fast: 0.2,
  base: 0.38,
  slow: 0.65,
  reveal: 0.9,
} as const;

/** The same durations in milliseconds, for timers and CSS strings. */
export const ms = {
  instant: 120,
  fast: 200,
  base: 380,
  slow: 650,
  reveal: 900,
} as const;

export const spring = {
  ui: { type: 'spring', stiffness: 400, damping: 32 },
  card: { type: 'spring', stiffness: 220, damping: 26 },
  camera: { type: 'spring', stiffness: 60, damping: 18 },
} as const;

/** Stagger between siblings, in seconds. */
export const stagger = {
  tight: 0.04,
  base: 0.08,
  loose: 0.12,
} as const;

/** How far things travel, in px. Never more than these. */
export const rise = {
  text: 12,
  card: 20,
  /** Phones: every rise is this short. */
  mobile: 8,
} as const;

/** Viewport trigger: about a quarter of the element in view, once. */
export const inView = { once: true, amount: 0.25 } as const;

/**
 * The base reveal order every section follows, in seconds from the moment the
 * section's header comes into view: eyebrow line draws, heading lines rise,
 * then the lead (+80 ms) and the actions (+160 ms). The +80/+160 are counted
 * from the heading's second line, so a two-line heading has started before
 * the lead moves.
 */
export const sectionTiming = {
  eyebrowLine: 0,
  eyebrowLabel: 0.18,
  heading: 0.12,
  lead: 0.12 + stagger.base + 0.08,
  action: 0.12 + stagger.base + 0.16,
} as const;

/** Page load: hero copy first, the stage right after, then the readings strip. All interactive by 1.4 s. */
export const loadTiming = {
  eyebrow: 0.05,
  heading: 0.15,
  lead: 0.15 + stagger.base * 2 + 0.08,
  actions: 0.15 + stagger.base * 2 + 0.16,
  stage: 0.55,
  ticker: 0.9,
  /** Everything is interactive by here. */
  done: 1.4,
} as const;

export const isPhone = () => typeof window !== 'undefined' && window.matchMedia('(max-width: 639px)').matches;
