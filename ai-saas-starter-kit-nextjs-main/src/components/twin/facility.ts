/* The facility, in metres. One floor, 40 × 24 m, seen from its front corner.
   Back walls run along y = 0 and x = 0; the front is cut away so the inside
   shows, the way an architect's cutaway would. */

import type { P2, P3 } from './iso';

export const FLOOR = { w: 40, d: 24 };
export const WALL_H = 3.2;
export const PART_H = 1.4;

export type Solid = {
  key: string;
  x: number;
  y: number;
  w: number;
  d: number;
  h: number;
  z?: number;
  /** What it is, for how it is drawn. */
  kind: 'wall' | 'rack' | 'pallet' | 'machine' | 'belt' | 'column' | 'rail' | 'robotBase' | 'crate';
  /** Order it pops up in during the cold open. */
  i: number;
};

const solids: Solid[] = [];
let n = 0;
const add = (s: Omit<Solid, 'i' | 'key'>, split = 0) => {
  // Long things are cut into pieces so the painter's sort stays right.
  if (split && (s.w > split || s.d > split)) {
    const along = s.w >= s.d ? 'w' : 'd';
    const len = s[along];
    const parts = Math.ceil(len / split);
    for (let k = 0; k < parts; k++) {
      const off = (len / parts) * k;
      solids.push({
        ...s,
        x: along === 'w' ? s.x + off : s.x,
        y: along === 'd' ? s.y + off : s.y,
        w: along === 'w' ? len / parts : s.w,
        d: along === 'd' ? len / parts : s.d,
        key: `${s.kind}-${n}-${k}`,
        i: n,
      });
    }
  } else solids.push({ ...s, key: `${s.kind}-${n}`, i: n });
  n++;
};

// Partitions between the rooms along the back, low enough to see over.
add({ kind: 'wall', x: 9.92, y: 0, w: 0.16, d: 10, h: PART_H }, 2);
add({ kind: 'wall', x: 19.92, y: 0, w: 0.16, d: 10, h: PART_H }, 2);
// Racks in the dry store.
for (const y of [1.6, 4.6, 7.4]) add({ kind: 'rack', x: 1, y, w: 7.6, d: 1, h: 2.4 }, 2);
// Cold room: a rack along the back and a pallet in the middle.
add({ kind: 'rack', x: 14.4, y: 0.7, w: 5, d: 1, h: 2.2 }, 2);
add({ kind: 'pallet', x: 15.6, y: 5, w: 1.8, d: 1.3, h: 1.1 });
// Dock: pallets waiting to go out.
add({ kind: 'pallet', x: 23, y: 3, w: 1.8, d: 1.3, h: 1.3 });
add({ kind: 'pallet', x: 23, y: 6, w: 1.8, d: 1.3, h: 0.9 });
add({ kind: 'pallet', x: 27, y: 3, w: 1.8, d: 1.3, h: 1.5 });
add({ kind: 'crate', x: 33, y: 4, w: 2.4, d: 1.6, h: 1.2 });
add({ kind: 'crate', x: 36.4, y: 2.2, w: 1.6, d: 1.6, h: 0.8 });
// Front walls of the dry store and cold room, with a gap for each door.
add({ kind: 'wall', x: 0, y: 9.92, w: 4, d: 0.16, h: PART_H }, 2);
add({ kind: 'wall', x: 6, y: 9.92, w: 4, d: 0.16, h: PART_H }, 2);
add({ kind: 'wall', x: 10, y: 9.92, w: 4, d: 0.16, h: PART_H }, 2);
add({ kind: 'wall', x: 16, y: 9.92, w: 4, d: 0.16, h: PART_H }, 2);
// Columns that carry the gateways and a camera.
for (const x of [3, 14, 27, 30.6]) add({ kind: 'column', x: x - 0.2, y: 12, w: 0.4, d: 0.4, h: 3 });
// Production line: three stations behind one belt.
for (const x of [4.5, 12.5, 20.5]) add({ kind: 'machine', x, y: 12.9, w: 3, d: 2, h: 1.6 });
add({ kind: 'belt', x: 2, y: 15.4, w: 27, d: 1.2, h: 0.9 }, 1.5);
// Robot cell: a low rail at the back and the robot's base.
add({ kind: 'rail', x: 31, y: 12.1, w: 8.8, d: 0.1, h: 1 }, 2.2);
add({ kind: 'robotBase', x: 34.4, y: 16.9, w: 1.2, d: 1.2, h: 0.8 });

export const SOLIDS = solids;
export const SOLID_COUNT = n;

/** Floor outlines drawn in the cold open, before anything rises. */
export const PLAN_LINES: P2[][] = [
  [[0, 0], [40, 0], [40, 24], [0, 24], [0, 0]],
  [[0, 10], [4, 10]],
  [[6, 10], [14, 10]],
  [[16, 10], [20, 10]],
  [[10, 0], [10, 10]],
  [[20, 0], [20, 10]],
  [[0.5, 10.6], [29.5, 10.6]],
  [[0.5, 12.6], [29.5, 12.6]],
  [[2, 15.4], [29, 15.4], [29, 16.6], [2, 16.6], [2, 15.4]],
  [[30.4, 12.1], [39.8, 12.1]],
];

export const ROOMS = {
  dry: { x: 0, y: 0, w: 10, d: 10, name: 'Dry store' },
  cold: { x: 10, y: 0, w: 10, d: 10, name: 'Cold room' },
  dock: { x: 20, y: 0, w: 20, d: 10, name: 'Dock' },
};

export const DOOR = { hinge: [14, 10] as P2, len: 2, h: 1.4 };

/** Ceiling lamps, lit on the night shift (dark theme). Plan position; they hang at LAMP_Z. */
export const LAMPS: P2[] = [
  [5, 5],
  [15, 5],
  [30, 5],
  [7, 17.5],
  [19, 18],
  [31, 19],
];
export const LAMP_Z = 3.1;
export const DOCK_DOORS = [24, 29, 34];

export type Gateway = { id: string; at: P3; i: number };
export const GATEWAYS: Gateway[] = [
  { id: 'GW-1', at: [3, 12.2, 3.25], i: 0 },
  { id: 'GW-2', at: [17, 0.15, 2.75], i: 1 },
  { id: 'GW-3', at: [14, 12.2, 3.25], i: 2 },
  { id: 'GW-4', at: [27, 12.2, 3.25], i: 3 },
];
export const gw = (id: string) => GATEWAYS.find((g) => g.id === id)!.at;

export type Sensor = { id: string; at: P3; mount: 'wall-y' | 'wall-x' | 'top' };
export const SENSORS: Sensor[] = [
  { id: 'T-01', at: [12.2, 0.15, 1.8], mount: 'wall-y' },
  { id: 'E-01', at: [16.5, 5.65, 1.1], mount: 'top' },
  { id: 'T-02', at: [0.15, 5.6, 1.8], mount: 'wall-x' },
  { id: 'T-03', at: [31.5, 0.15, 1.8], mount: 'wall-y' },
  { id: 'E-02', at: [6, 13.9, 1.6], mount: 'top' },
  { id: 'E-03', at: [22, 13.9, 1.6], mount: 'top' },
];
export const sensor = (id: string) => SENSORS.find((s) => s.id === id)!.at;

export type Cam = { id: string; at: P3; aim: P2 };
export const CAMERAS: Cam[] = [
  { id: 'Camera 04', at: [29.2, 23.2, 3.6], aim: [14, 18] },
  { id: 'Camera 02', at: [38.5, 0.15, 2.9], aim: [32, 6] },
  { id: 'Camera 03', at: [30.6, 12.2, 3.2], aim: [35, 18] },
];

/** Where camera 04 sees on the floor: the whole of line 2. */
export const FRUSTUM: P2[] = [
  [3.5, 14.6],
  [24.5, 14.6],
  [26.5, 21.6],
  [5.5, 21.6],
];

export const ZONE_B: P2[] = [
  [31.8, 14],
  [38.6, 14],
  [38.6, 21.6],
  [34.2, 21.6],
  [31.8, 19.4],
];

export const STATIONS = [
  { id: 'Station A', x: 6 },
  { id: 'Station B', x: 14 },
  { id: 'Station C', x: 22 },
];
export const OPERATOR_Y = 17.7;

export function inPolygon([x, y]: P2, poly: P2[]) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
