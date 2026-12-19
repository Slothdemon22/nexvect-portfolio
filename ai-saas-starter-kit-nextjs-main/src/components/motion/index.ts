/* The motion primitives. Every animated section builds on these, so the site
   shares one "signal language". Tokens: src/lib/motion.ts. Rules: MOTION.md. */
export { RevealScope, Reveal } from './reveal';
export { LineReveal } from './line-reveal';
export { Eyebrow } from './eyebrow';
export { DrawLine } from './draw-line';
export { RollingNumber } from './rolling-number';
export { SignalPath, Packet } from './signal-path';
export { Ripple } from './ripple';
export { Sparkline } from './sparkline';
export { useShown, useLoopActive, usePageVisible } from './use-shown';
