'use client';

/* Deployment switch. Choosing On-prem, Hybrid or Cloud moves each part of the
   system to its side of the plant boundary along a slight arc, one after the
   other, then a loop of packets shows what crosses the boundary in that mode.
   Everything moves on one clock in this component; the mode config lives in
   content/deployment.ts. */

import { useReducedMotionSafe } from '@/lib/use-reduced';
import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Section } from '@/components/ui/section';
import { DrawLine } from '@/components/motion/draw-line';
import { Reveal } from '@/components/motion/reveal';
import { stagger } from '@/lib/motion';
import { SectionHeader } from '@/components/ui/section-header';
import { TextLink } from '@/components/ui/text-link';
import type { ColumnItem } from '@/components/ui/column-grid';
import { deployBlocks, deployCycle, deployModes, deployTiming as TM, type Lane, type PacketKind } from '@/content/deployment';
import { deployments, type DeploymentId } from '@/content/site';
import { cn } from '@/lib/utils';

const useIso = typeof window === 'undefined' ? useEffect : useLayoutEffect;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const io = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
type Pt = { x: number; y: number };

/* ───────── Geometry: where every slot is, for the current size ───────── */

type Geo = {
  vertical: boolean;
  w: number;
  h: number;
  blockW: number;
  blockH: number;
  plant: { x: number; y: number; w: number; h: number };
  cloud: { x: number; y: number; w: number; h: number };
  /** The boundary: x for side by side, y when stacked. */
  edge: number;
  slot: (side: 'plant' | 'cloud', k: number) => Pt;
};

function geometry(w: number): Geo {
  const vertical = w < 560;
  const pad = 14;
  const head = 44;
  const step = 54;
  const blockH = 44;
  const panelH = head + 4 * step + 6;
  if (!vertical) {
    const band = Math.max(104, Math.min(132, w * 0.17));
    const pw = (w - band) / 2;
    const blockW = pw - pad * 2;
    return {
      vertical,
      w,
      h: panelH,
      blockW,
      blockH,
      plant: { x: 0, y: 0, w: pw, h: panelH },
      cloud: { x: pw + band, y: 0, w: pw, h: panelH },
      edge: pw + band / 2,
      slot: (side, k) => ({ x: (side === 'plant' ? 0 : pw + band) + pad + blockW / 2, y: head + k * step + blockH / 2 }),
    };
  }
  const band = 72;
  // Leave a lane on the right for the packets' rail.
  const blockW = w - pad * 2 - 36;
  return {
    vertical,
    w,
    h: panelH * 2 + band,
    blockW,
    blockH,
    plant: { x: 0, y: 0, w, h: panelH },
    cloud: { x: 0, y: panelH + band, w, h: panelH },
    edge: panelH + band / 2,
    slot: (side, k) => ({ x: pad + blockW / 2, y: (side === 'plant' ? 0 : panelH + band) + head + k * step + blockH / 2 }),
  };
}

/** Clear space between the two columns of blocks, where a block in transit narrows to pass. */
const gapW = (geo: Geo) => geo.cloud.x + 14 - (geo.plant.x + geo.plant.w - 14);

function targets(geo: Geo, mode: DeploymentId): Pt[] {
  const m = deployModes[mode];
  const out: Pt[] = [];
  m.plant.forEach((b, k) => (out[b] = geo.slot('plant', k)));
  m.cloud.forEach((b, k) => (out[b] = geo.slot('cloud', k)));
  return out;
}

/* ───────── Packets ───────── */

function polyLen(pts: Pt[]) {
  let L = 0;
  for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
  return L;
}
function pointAt(pts: Pt[], d: number): { p: Pt; seg: number } {
  for (let i = 1; i < pts.length; i++) {
    const l = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    if (d <= l || i === pts.length - 1) {
      const q = l ? clamp(d / l) : 0;
      return { p: { x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * q, y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * q }, seg: i - 1 };
    }
    d -= l;
  }
  return { p: pts[pts.length - 1], seg: pts.length - 2 };
}

const HEX = '0123456789abcdef';
const scramble = (seed: number) => Array.from({ length: 4 }, (_, i) => HEX[Math.floor(Math.abs(Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453)) % 16]).join('');

function Filmstrip({ x, y, opacity = 1 }: { x: number; y: number; opacity?: number }) {
  return (
    <g transform={`translate(${x - 9} ${y - 6.5})`} opacity={opacity}>
      <rect width={18} height={13} rx={1.5} fill="var(--twin-blue-soft)" stroke="var(--twin-ink)" strokeWidth={1} />
      {[3, 7.5, 12].map((sx) => (
        <g key={sx}>
          <rect x={sx} y={1.6} width={2.4} height={1.8} fill="var(--twin-ink)" />
          <rect x={sx} y={9.6} width={2.4} height={1.8} fill="var(--twin-ink)" />
        </g>
      ))}
      <rect x={4} y={4.4} width={10} height={4.2} fill="var(--twin-blue)" opacity={0.55} />
    </g>
  );
}

function Lock({ x, y, size = 1, color = 'var(--twin-ink)' }: { x: number; y: number; size?: number; color?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path d="M-3.2,-1 V-3.4 A3.2,3.2 0 0 1 3.2,-3.4 V-1" fill="none" stroke={color} strokeWidth={1.3} />
      <rect x={-4.6} y={-1.2} width={9.2} height={7} rx={1.4} fill={color} />
    </g>
  );
}

/* ───────── The section ───────── */

/** A block's move as keyframes: centre and width at each time. Between two keys
    the block eases along the straight segment; a `glide` key joins its segment to
    the next so the block keeps speed through the gate. */
type Key = { t: number; c: Pt; w: number };
type Anim = { keys: Key[]; end: number };

function sampleAnim(a: Anim, now: number): { c: Pt; w: number } {
  const k = a.keys;
  if (now <= k[0].t) return { c: k[0].c, w: k[0].w };
  for (let i = 1; i < k.length; i++) {
    if (now < k[i].t) {
      const e = io(clamp((now - k[i - 1].t) / (k[i].t - k[i - 1].t)));
      return { c: { x: k[i - 1].c.x + (k[i].c.x - k[i - 1].c.x) * e, y: k[i - 1].c.y + (k[i].c.y - k[i - 1].c.y) * e }, w: k[i - 1].w + (k[i].w - k[i - 1].w) * e };
    }
  }
  const last = k[k.length - 1];
  return { c: last.c, w: last.w };
}

export default function Deployment({
  id = 'deployment',
  title = 'Your data stays where you decide.',
  points,
  link,
  children,
}: {
  id?: string;
  title?: string;
  /** Feature columns under the diagram; the first one shows where things run in the current mode. */
  points?: readonly ColumnItem[];
  link?: { href: string; label: string };
  /** Rendered under the diagram, e.g. extra notes. */
  children?: ReactNode;
}) {
  const reduced = useReducedMotionSafe();
  const [mode, setMode] = useState<DeploymentId>('on-prem');
  const [dir, setDir] = useState(1);
  const [auto, setAuto] = useState(true);
  const [inView, setInView] = useState(false);
  const [width, setWidth] = useState(640);
  const [, setTick] = useState(0);
  const sectionRef = useRef<HTMLDivElement>(null);
  const diagramRef = useRef<HTMLDivElement>(null);
  const optRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const geo = useMemo(() => geometry(width), [width]);
  const pos = useRef<Pt[]>(targets(geometry(640), 'on-prem'));
  const anims = useRef<(Anim | null)[]>([]);
  const size = useRef<number[]>([]);
  const ticks = useRef<{ at: number; t: number }[]>([]);
  const loopStart = useRef<number>(0);
  const lastGeo = useRef<Geo | null>(null);

  // Size the diagram from its container.
  useIso(() => {
    const el = diagramRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const o = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.25 });
    o.observe(el);
    return () => o.disconnect();
  }, []);

  // When the mode changes, each block moves from where it is to its new slot.
  useIso(() => {
    const to = targets(geo, mode);
    const now = performance.now();
    const resized = lastGeo.current !== geo;
    lastGeo.current = geo;
    if (resized || reduced) {
      pos.current = to;
      size.current = [];
      anims.current = [];
      loopStart.current = now;
      setTick((n) => n + 1);
      return;
    }
    // No two blocks ever overlap. Blocks that cross go one at a time through a
    // single gate on the boundary; the side that gains blocks makes room first,
    // the side that loses them closes up only after they have gone.
    const M = TM.move;
    const side = (p: Pt) => (geo.vertical ? p.y < geo.edge : p.x < geo.edge);
    const from = (b: number) => pos.current[b] ?? to[b];
    const fromW = (b: number) => size.current[b] ?? geo.blockW;
    const crossers = to.map((_, b) => b).filter((b) => side(from(b)) !== side(to[b]));
    const stayers = to.map((_, b) => b).filter((b) => !crossers.includes(b) && (Math.hypot(to[b].x - from(b).x, to[b].y - from(b).y) > 1 || Math.abs(fromW(b) - geo.blockW) > 1));
    const toCloud = crossers.length > 0 && side(from(crossers[0]));
    // Moving down the pipeline (plant to cloud) the lowest block leaves first; coming back, the top one.
    crossers.sort((p, q) => (toCloud ? q - p : p - q));
    const gaining = (b: number) => side(to[b]) !== toCloud; // stayer on the side that receives blocks
    const slide = (b: number, start: number, dur: number) => ({ keys: [{ t: start, c: { ...from(b) }, w: fromW(b) }, { t: start + dur, c: to[b], w: geo.blockW }], end: start + dur });
    anims.current = [];
    let t = now;
    const makeRoom = stayers.filter((b) => !crossers.length || gaining(b));
    makeRoom.forEach((b) => (anims.current[b] = slide(b, now, 0.55 * M)));
    if (makeRoom.length && crossers.length) t = now + 0.5 * M;
    // The gate: on side-by-side panels, the middle of the boundary; stacked, where the blocks pass.
    const gateY = geo.slot('plant', 0).y + 1.5 * (geo.slot('plant', 1).y - geo.slot('plant', 0).y);
    crossers.forEach((b) => {
      const S = from(b);
      const D = to[b];
      let keys: Key[];
      if (geo.vertical) {
        const travel = (0.55 + 0.25 * Math.min(1, Math.abs(D.y - S.y) / 400)) * M;
        keys = [
          { t, c: { ...S }, w: fromW(b) },
          { t: t + travel, c: D, w: geo.blockW },
        ];
        anims.current[b] = { keys, end: t + travel };
        t += travel * 0.92;
      } else {
        const gx = geo.edge;
        const cw = gapW(geo) - 16;
        const collapse = 0.3 * M;
        const glide = (0.3 + 0.25 * Math.min(1, (Math.abs(gateY - S.y) + Math.abs(D.y - gateY)) / 160)) * M;
        const expand = 0.32 * M;
        const d1 = Math.abs(gateY - S.y);
        const d2 = Math.abs(D.y - gateY);
        const tg = t + collapse + glide * (d1 + d2 > 0 ? d1 / (d1 + d2) : 0.5);
        keys = [
          { t, c: { ...S }, w: fromW(b) },
          { t: t + collapse, c: { x: gx, y: S.y }, w: cw },
          { t: tg, c: { x: gx, y: gateY }, w: cw },
          { t: t + collapse + glide, c: { x: gx, y: D.y }, w: cw },
          { t: t + collapse + glide + expand, c: D, w: geo.blockW },
        ].filter((k, i, arr) => i === 0 || k.t > arr[i - 1].t + 1);
        anims.current[b] = { keys, end: t + collapse + glide + expand };
        t += collapse + glide + expand * 0.9;
      }
    });
    stayers.filter((b) => !makeRoom.includes(b)).forEach((b) => (anims.current[b] = slide(b, t, 0.55 * M)));
    const last = Math.max(now, ...anims.current.filter(Boolean).map((a) => a!.end));
    loopStart.current = last + TM.settle;
    setTick((n) => n + 1);
  }, [mode, geo, reduced]);

  // One clock: block moves, boundary ticks and the packet loop.
  useEffect(() => {
    if (!inView) return;
    let raf = 0;
    const frame = (now: number) => {
      anims.current.forEach((a, b) => {
        if (!a) return;
        const { c: p, w } = sampleAnim(a, now);
        const prev = pos.current[b];
        if (prev) {
          const was = geo.vertical ? prev.y < geo.edge : prev.x < geo.edge;
          const is = geo.vertical ? p.y < geo.edge : p.x < geo.edge;
          if (was !== is) ticks.current.push({ at: geo.vertical ? p.x : p.y, t: now });
        }
        pos.current[b] = p;
        size.current[b] = w;
        if (now >= a.end) anims.current[b] = null;
      });
      ticks.current = ticks.current.filter((k) => now - k.t < TM.tick);
      setTick((n) => (n + 1) % 1e6);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [inView, geo]);

  // Auto-cycle while in view, until the visitor chooses.
  useEffect(() => {
    if (!auto || !inView || reduced) return;
    const t = window.setTimeout(() => {
      const i = deployCycle.indexOf(mode);
      setDir(1);
      setMode(deployCycle[(i + 1) % deployCycle.length]);
    }, TM.cycle);
    return () => window.clearTimeout(t);
  }, [auto, inView, mode, reduced]);

  const choose = useCallback(
    (next: DeploymentId, focus = false) => {
      setAuto(false);
      const a = deployCycle.indexOf(mode);
      const b = deployCycle.indexOf(next);
      if (b !== a) setDir(b > a ? 1 : -1);
      setMode(next);
      if (focus) optRefs.current[b]?.focus();
    },
    [mode]
  );
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = deployCycle.indexOf(mode);
    const n = deployCycle.length;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') choose(deployCycle[(i + 1) % n], true);
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') choose(deployCycle[(i - 1 + n) % n], true);
    else if (e.key === 'Home') choose(deployCycle[0], true);
    else if (e.key === 'End') choose(deployCycle[n - 1], true);
    else return;
    e.preventDefault();
  };

  /* ───────── Frame state ───────── */
  const now = typeof performance !== 'undefined' ? performance.now() : 0;
  const m = deployModes[mode];
  const current = deployments.find((d) => d.id === mode)!;
  const settled = anims.current.every((a) => !a);
  const loopT = settled && !reduced && inView ? (now - loopStart.current) / 1000 : -1;
  const loopIn = clamp(loopT / 0.4);
  const P = pos.current;
  const cloudUsed = m.cloud.length > 0;
  const centre = (b: number) => P[b] ?? geo.slot('plant', b);

  // Lane paths from where the blocks are now. Packets run on a thin rail beside
  // the blocks, on the side that faces the boundary, so they stay in view.
  const inPlant = (p: Pt) => (geo.vertical ? p.y < geo.edge : p.x < geo.edge);
  const anchor = (b: number) => {
    const c = centre(b);
    const right = geo.vertical || inPlant(c);
    const off = geo.vertical ? 18 : 7;
    return { at: { x: c.x + (right ? 1 : -1) * (geo.blockW / 2), y: c.y }, rail: { x: c.x + (right ? 1 : -1) * (geo.blockW / 2 + off), y: c.y } };
  };
  const lanePts = (lane: Lane): Pt[] => {
    if ('path' in lane) {
      const out: Pt[] = [];
      lane.path.forEach((b, i) => {
        const a = anchor(b);
        if (i === 0) out.push(a.at, a.rail);
        else out.push(a.rail, a.at);
        if (i > 0 && i < lane.path.length - 1) out.push(a.at, a.rail);
      });
      return out;
    }
    const a = anchor(lane.bounce);
    return geo.vertical ? [a.at, a.rail, { x: a.rail.x, y: geo.edge - 3 }] : [a.at, a.rail, { x: geo.edge - 3, y: a.rail.y }];
  };
  // Where the data crosses the boundary in this mode, for the gate and its label.
  let crossAt = geo.vertical ? geo.w / 2 : geo.h / 2;
  for (const lane of m.lanes) {
    if (!('path' in lane)) continue;
    const pts = lanePts(lane);
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1];
      const b = pts[i];
      const ka = geo.vertical ? a.y : a.x;
      const kb = geo.vertical ? b.y : b.x;
      if ((ka - geo.edge) * (kb - geo.edge) < 0) {
        const q = (geo.edge - ka) / (kb - ka);
        crossAt = geo.vertical ? a.x + (b.x - a.x) * q : a.y + (b.y - a.y) * q;
      }
    }
  }
  const gateHalf = 26;

  const packets: ReactNode[] = [];
  const trails: ReactNode[] = [];
  const flashes: ReactNode[] = [];
  if (loopT > 0) {
    m.lanes.forEach((lane, li) => {
      const pts = lanePts(lane);
      const L = polyLen(pts);
      const phase = lane.phase ?? 0;
      const span = 'bounce' in lane ? (2 * L) / lane.speed : L / lane.speed;
      const first = Math.max(0, Math.floor((loopT - phase - span) / lane.every));
      for (let k = first; ; k++) {
        const age = loopT - phase - k * lane.every;
        if (age < 0) break;
        if (age > span) continue;
        let d = age * lane.speed;
        let kind: PacketKind;
        if ('bounce' in lane) {
          const hit = L / lane.speed;
          if (d > L) d = 2 * L - d;
          kind = lane.kind;
          const since = age - hit;
          if (since >= 0 && since * 1000 < TM.lockFlash) {
            const q = since / (TM.lockFlash / 1000);
            const wp = pts[pts.length - 1];
            flashes.push(
              <g key={`fl-${li}-${k}`} opacity={1 - q}>
                <circle cx={wp.x} cy={wp.y} r={10 + q * 8} fill="none" stroke="var(--twin-red)" strokeWidth={1} />
                <Lock x={wp.x + (geo.vertical ? 16 : 0)} y={wp.y + (geo.vertical ? 0 : -16)} size={0.9} color="var(--twin-red)" />
              </g>
            );
          }
        } else kind = lane.kinds[Math.min(lane.kinds.length - 1, pointAt(pts, d).seg)];
        const { p } = pointAt(pts, d);
        // A short trail behind each packet, the way it came.
        const back = 'bounce' in lane && age * lane.speed > L ? 1 : -1;
        for (let j = 1; j <= 5; j++) {
          const td = d + back * j * 5;
          if (td < 0 || td > L) break;
          const q = pointAt(pts, td).p;
          trails.push(<circle key={`tr-${li}-${k}-${j}`} cx={q.x} cy={q.y} r={4 * (1 - j * 0.14)} fill="var(--twin-blue)" opacity={(0.42 - j * 0.075) * Math.min(clamp(age / 0.25), clamp((span - age) / 0.25)) * loopIn} />);
        }
        const fade = Math.min(clamp(age / 0.25), clamp((span - age) / 0.25)) * loopIn;
        const along = geo.vertical ? p.y - geo.edge : p.x - geo.edge;
        if ('path' in lane && lane.encrypt && Math.abs(along) < gateHalf + 8 && kind === 'video') {
          // Inside the encrypted segment: locked, its content scrambled.
          packets.push(
            <g key={`p-${li}-${k}`} transform={`translate(${p.x} ${p.y})`} opacity={fade}>
              <rect x={-24} y={-8} width={48} height={16} rx={3} fill="var(--twin-card)" stroke="var(--twin-blue)" strokeWidth={1} />
              <Lock x={-15} y={-1.5} size={0.75} color="var(--twin-blue)" />
              <text x={-7} y={3.6} fontSize={9.5} fontFamily="var(--font-mono)" fill="var(--twin-blue)">
                {scramble(k + Math.floor(loopT * 14))}…
              </text>
            </g>
          );
        } else if (kind === 'video') packets.push(<Filmstrip key={`p-${li}-${k}`} x={p.x} y={p.y} opacity={fade} />);
        else packets.push(<circle key={`p-${li}-${k}`} cx={p.x} cy={p.y} r={4} fill="var(--twin-blue)" opacity={fade} />);
      }
    });
  }

  /* ───────── Boundary ───────── */
  const bLine = geo.vertical
    ? { x1: 0, y1: geo.edge, x2: geo.w, y2: geo.edge }
    : { x1: geo.edge, y1: 0, x2: geo.edge, y2: geo.h };
  const gateSeg = geo.vertical
    ? { x1: crossAt - gateHalf, y1: geo.edge, x2: crossAt + gateHalf, y2: geo.edge }
    : { x1: geo.edge, y1: crossAt - gateHalf, x2: geo.edge, y2: crossAt + gateHalf };
  const labelPos = geo.vertical ? { left: crossAt - 44, top: geo.edge } : { left: geo.edge, top: crossAt + (m.gate === 'wall' ? 34 : gateHalf + 30) };

  const boundary = (
    <g>
      {m.gate === 'wall' ? (
        <>
          <line {...bLine} stroke="var(--twin-ink)" strokeWidth={2.4} />
          <g transform={`translate(${geo.vertical ? crossAt : geo.edge} ${geo.vertical ? geo.edge : crossAt})`}>
            <circle r={13} fill="var(--twin-card)" stroke="var(--twin-ink)" strokeWidth={1.2} />
            <Lock x={0} y={-0.5} size={1} />
          </g>
        </>
      ) : (
        <>
          <line {...bLine} stroke="var(--twin-blue)" strokeWidth={1} strokeDasharray={m.gate === 'filter' ? '5 5' : undefined} opacity={0.7} />
          <line {...gateSeg} stroke="var(--twin-blue)" strokeWidth={m.gate === 'encrypted' ? 4 : 2.4} strokeLinecap="round" />
          {m.gate === 'encrypted' && <Lock x={geo.vertical ? crossAt + 14 : geo.edge + 12} y={geo.vertical ? geo.edge - 14 : crossAt - gateHalf - 6} size={0.85} color="var(--twin-blue)" />}
          {reduced && (
            // Without motion, a static arrow says which way data goes.
            <g transform={`translate(${geo.vertical ? crossAt : geo.edge} ${geo.vertical ? geo.edge : crossAt}) rotate(${geo.vertical ? 90 : 0})`}>
              <line x1={-26} y1={0} x2={22} y2={0} stroke="var(--twin-blue)" strokeWidth={1.6} />
              <path d="M16,-5 L24,0 L16,5" fill="none" stroke="var(--twin-blue)" strokeWidth={1.6} strokeLinejoin="round" />
            </g>
          )}
        </>
      )}
      {ticks.current.map((k, i) => {
        const q = (now - k.t) / TM.tick;
        return geo.vertical ? (
          <line key={i} x1={k.at} y1={geo.edge - 8} x2={k.at} y2={geo.edge + 8} stroke="var(--twin-blue)" strokeWidth={2.4} opacity={1 - q} />
        ) : (
          <line key={i} x1={geo.edge - 8} y1={k.at} x2={geo.edge + 8} y2={k.at} stroke="var(--twin-blue)" strokeWidth={2.4} opacity={1 - q} />
        );
      })}
    </g>
  );

  const dashOffset = loopT > 0 ? -loopT * 22 : 0;

  return (
    <Section id={id} name="Deployment" tone="sheet">
      <div ref={sectionRef}>
        <SectionHeader title={title} />
        <div className="grid gap-x-6 gap-y-12 lg:grid-cols-10">
          <div className="lg:col-span-4">
            {/* Segmented control: a radiogroup with a sliding pill */}
            <div role="radiogroup" aria-label="Deployment model" onKeyDown={onKeyDown} className="relative flex border border-ink/25 p-1">
              {deployCycle.map((d, i) => {
                const on = d === mode;
                const label = deployments.find((x) => x.id === d)!.label;
                return (
                  <button
                    key={d}
                    ref={(el) => {
                      optRefs.current[i] = el;
                    }}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    tabIndex={on ? 0 : -1}
                    onClick={() => choose(d)}
                    className={cn('relative h-11 flex-1 text-[0.9375rem] font-medium transition-colors duration-300', on ? 'text-paper' : 'text-ink hover:text-signal-deep')}
                  >
                    {on && (
                      <motion.span
                        layoutId={`${id}-pill`}
                        aria-hidden
                        className="absolute inset-0 bg-ink"
                        transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 34, mass: 0.8 }}
                      >
                        {/* a brief stretch toward the direction of travel */}
                        <motion.span
                          key={mode}
                          className="absolute inset-0 bg-ink"
                          style={{ originX: dir > 0 ? 0 : 1 }}
                          initial={reduced ? false : { scaleX: 1.14 }}
                          animate={{ scaleX: 1 }}
                          transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                        />
                      </motion.span>
                    )}
                    <span className="relative">{label}</span>
                    {on && auto && inView && !reduced && (
                      <span aria-hidden key={`${mode}-bar`} className="absolute inset-x-2 -bottom-[5px] h-[2px] origin-left bg-signal" style={{ animation: `tab-progress ${TM.cycle}ms linear both` }} />
                    )}
                  </button>
                );
              })}
            </div>

            <motion.div layout={!reduced} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className="mt-8 overflow-hidden">
              <AnimatePresence mode="wait" initial={false} custom={dir}>
                <motion.div
                  key={mode}
                  custom={dir}
                  initial={reduced ? false : { opacity: 0, x: 6 * dir }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={reduced ? undefined : { opacity: 0, x: -6 * dir, transition: { duration: 0.16 } }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                >
                  <h3 className="title">{current.title}</h3>
                  <p className="mt-3 max-w-[42ch] text-mute">{current.body}</p>
                </motion.div>
              </AnimatePresence>
            </motion.div>
            <p className="sr-only" aria-live="polite">
              {m.sentence}
            </p>
          </div>

          <div className="lg:col-span-6">
            <div ref={diagramRef} aria-hidden className="relative w-full" style={{ height: geo.h }}>
              {/* panels */}
              <div className="absolute border border-ink/25 bg-[var(--twin-ground)]" style={{ left: geo.plant.x, top: geo.plant.y, width: geo.plant.w, height: geo.plant.h }}>
                <p className="px-[14px] pt-3.5 text-sm font-medium text-mute">Inside your plant</p>
              </div>
              <div
                className="absolute border transition-[border-color,background-color] duration-500"
                style={{
                  left: geo.cloud.x,
                  top: geo.cloud.y,
                  width: geo.cloud.w,
                  height: geo.cloud.h,
                  borderStyle: cloudUsed ? 'solid' : 'dashed',
                  borderColor: cloudUsed ? 'color-mix(in srgb, var(--c-ink) 25%, transparent)' : 'var(--twin-sleep)',
                  background: cloudUsed ? 'var(--twin-ground)' : 'transparent',
                }}
              >
                <p className="px-[14px] pt-3.5 text-sm font-medium text-mute">Cloud</p>
                <AnimatePresence>
                  {!cloudUsed && (
                    <motion.p
                      initial={reduced ? false : { opacity: 0 }}
                      animate={{ opacity: 1, transition: { delay: reduced ? 0 : 0.35 } }}
                      exit={{ opacity: 0, transition: { duration: 0.2 } }}
                      className="absolute inset-0 flex items-center justify-center text-[0.9375rem] text-mute"
                    >
                      Not used
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              <svg className="pointer-events-none absolute inset-0 overflow-visible" width={geo.w} height={geo.h}>
                {/* dashed signal paths, the same language as the hero */}
                {loopT > 0 &&
                  m.lanes.map((lane, li) => (
                    <polyline
                      key={li}
                      points={lanePts(lane).map((p) => `${p.x},${p.y}`).join(' ')}
                      fill="none"
                      stroke="var(--twin-blue)"
                      strokeWidth={1}
                      strokeDasharray="4 5"
                      strokeDashoffset={dashOffset}
                      opacity={0.55 * loopIn}
                    />
                  ))}
                {boundary}
                {trails}
                {packets}
                {flashes}
              </svg>

              {/* the four blocks: one element each, moving between slots */}
              {deployBlocks.map((label, b) => {
                const p = centre(b);
                const moving = !!anims.current[b];
                const bw = size.current[b] ?? geo.blockW;
                // While it narrows to pass the gate, the label steps down a size and wraps.
                const narrow = bw < geo.blockW * 0.6;
                return (
                  <div
                    key={label}
                    className={cn(
                      'absolute flex items-center overflow-hidden border border-ink bg-paper font-medium',
                      narrow ? 'px-2 text-[0.75rem] leading-tight' : 'px-3.5 text-[0.9375rem]',
                      moving && 'shadow-[0_12px_26px_-12px_rgba(15,22,35,0.5)]'
                    )}
                    style={{ width: bw, height: geo.blockH, transform: `translate(${p.x - bw / 2}px, ${p.y - geo.blockH / 2}px)`, zIndex: moving ? 6 : 1 }}
                  >
                    {label}
                  </div>
                );
              })}

              {/* what crosses, labelled where it crosses */}
              <div
                className={cn('osd absolute z-[3] -translate-x-1/2 -translate-y-1/2 px-1 py-1 text-center leading-snug', m.gate === 'wall' ? 'text-ink' : 'text-signal-deep', geo.vertical ? 'w-auto -translate-x-full text-right whitespace-nowrap' : 'w-[7rem]')}
                style={{ left: labelPos.left, top: labelPos.top }}
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span key={mode} className="block bg-[var(--c-sheet)] px-1" initial={reduced ? false : { opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={reduced ? undefined : { opacity: 0, y: -4 }} transition={{ duration: 0.25 }}>
                    {m.boundary}
                  </motion.span>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>

        {points && <Columns points={points} mode={mode} />}
        {link && (
          <TextLink href={link.href} className="mt-2">
            {link.label}
          </TextLink>
        )}
        {children && <div className="mt-16 lg:mt-24">{children}</div>}
      </div>
    </Section>
  );
}

/* ───────── Feature columns, with a small plant|cloud split in the first ───────── */

function Columns({ points, mode }: { points: readonly ColumnItem[]; mode: DeploymentId }) {
  const m = deployModes[mode];
  const plantShare = m.plant.length / 4;
  return (
    <Reveal as="ul" self stagger="base" className="mt-16 grid gap-x-8 lg:mt-24 lg:grid-cols-3">
      {points.map((item, i) => (
        <li key={i} className="relative pt-6 pb-10">
          <DrawLine self delay={0.05 + i * stagger.base} className="absolute inset-x-0 top-0 h-px bg-ink/20" />
          <div>
            <h3 className="title">{item.title}</h3>
            {item.body && <p className="mt-3 text-mute">{item.body}</p>}
            {i === 0 && (
              <div aria-hidden className="mt-5 max-w-[14rem]">
                <div className="flex h-1.5 overflow-hidden border border-ink/25">
                  <motion.span className="h-full bg-ink" animate={{ width: `${plantShare * 100}%` }} transition={{ type: 'spring', stiffness: 200, damping: 28 }} />
                  <span className="h-full flex-1 bg-[var(--twin-blue-soft)]" />
                </div>
                <p className="mt-2 flex justify-between font-mono text-[0.6875rem] text-mute tabular-nums">
                  <span>plant {m.plant.length}</span>
                  <span>cloud {m.cloud.length}</span>
                </p>
              </div>
            )}
          </div>
        </li>
      ))}
    </Reveal>
  );
}
