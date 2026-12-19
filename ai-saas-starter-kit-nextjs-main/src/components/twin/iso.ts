/* Isometric projection. World is metres on the facility floor: x along the
   back wall, y toward the viewer, z up. The view looks across the floor at 45°
   from the front corner, tilted down by `pitch` degrees. */

export type P2 = [number, number];
export type P3 = [number, number, number];

/** Pixels per metre at zoom 1, in viewBox units. */
export const UNIT = 19;
export const ISO_PITCH = 35.26;

export type Projector = {
  pitch: number;
  /** World point to scene units (before the camera transform). */
  p: (x: number, y: number, z?: number) => P2;
  /** Radii of a floor circle of radius r, as an axis-aligned ellipse. */
  ring: (r: number) => P2;
};

export function makeProjector(pitchDeg: number): Projector {
  const e = (pitchDeg * Math.PI) / 180;
  const se = Math.sin(e);
  const ce = Math.cos(e);
  const k = UNIT / Math.SQRT2;
  return {
    pitch: pitchDeg,
    p: (x, y, z = 0) => [(x - y) * k, (x + y) * k * se - z * UNIT * ce],
    ring: (r) => [r * UNIT, r * UNIT * se],
  };
}

export const pts = (list: P2[]) => list.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

export type Camera = { x: number; y: number; zoom: number };

/** The camera as a function from scene units to viewBox units. */
export function makeView(proj: Projector, cam: Camera, w: number, h: number, scale: number, centerY = h / 2 + 14) {
  const [cx, cy] = proj.p(cam.x, cam.y, 0);
  const s = cam.zoom * scale;
  const ox = w / 2 - cx * s;
  const oy = centerY - cy * s;
  return {
    s,
    ox,
    oy,
    transform: `translate(${ox.toFixed(2)} ${oy.toFixed(2)}) scale(${s.toFixed(4)})`,
    /** World point straight to the viewBox, for labels and cards that stay a fixed size. */
    at: (x: number, y: number, z = 0): P2 => {
      const [px, py] = proj.p(x, y, z);
      return [ox + px * s, oy + py * s];
    },
  };
}
export type View = ReturnType<typeof makeView>;
