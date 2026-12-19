/* The deployment switch: where each part of the system runs in each mode,
   what the boundary between the plant and the cloud says, and what data
   crosses it. The section component reads everything from here. */

import type { DeploymentId } from './site';

/** The four parts of the system, in pipeline order. */
export const deployBlocks = ['Cameras and sensors', 'Inference', 'Video storage', 'Dashboards and reports'] as const;

/** A packet type: `video` is drawn as a small filmstrip, `event` as a dot (events and reports). */
export type PacketKind = 'video' | 'event';

/**
 * A lane of packets. Either a path through blocks (by pipeline index), with a
 * packet kind for each hop, or a probe from one block to the boundary and back.
 * `every` is seconds between packets, `speed` is pixels per second, `phase`
 * delays the first packet.
 */
export type Lane =
  | { path: number[]; kinds: PacketKind[]; every: number; speed: number; phase?: number; encrypt?: boolean }
  | { bounce: number; kind: PacketKind; every: number; speed: number; phase?: number };

export type DeployMode = {
  plant: number[];
  cloud: number[];
  boundary: string;
  /** How the boundary is drawn: a wall, a filter that lets events through, or an encrypted gate. */
  gate: 'wall' | 'filter' | 'encrypted';
  lanes: Lane[];
  /** Read out to screen readers in place of the diagram. */
  sentence: string;
};

export const deployModes: Record<DeploymentId, DeployMode> = {
  'on-prem': {
    plant: [0, 1, 2, 3],
    cloud: [],
    boundary: 'Nothing crosses the boundary',
    gate: 'wall',
    lanes: [
      { path: [0, 1, 2, 3], kinds: ['event', 'event', 'event'], every: 0.9, speed: 95 },
      { bounce: 3, kind: 'event', every: 2.8, speed: 85, phase: 0.9 },
      { bounce: 1, kind: 'event', every: 3.6, speed: 85, phase: 2.2 },
    ],
    sentence: 'On-prem: cameras and sensors, inference, video storage, and dashboards and reports all run inside your plant. Nothing crosses to the cloud.',
  },
  hybrid: {
    plant: [0, 1, 2],
    cloud: [3],
    boundary: 'Events and reports only',
    gate: 'filter',
    lanes: [
      { path: [0, 1, 2], kinds: ['video', 'video'], every: 1.25, speed: 90 },
      { bounce: 2, kind: 'video', every: 3, speed: 80, phase: 1.4 },
      { path: [1, 3], kinds: ['event'], every: 0.85, speed: 120, phase: 0.5 },
    ],
    sentence: 'Hybrid: cameras and sensors, inference and video storage stay in your plant. Only events and reports go to the cloud, where the dashboards run.',
  },
  cloud: {
    plant: [0],
    cloud: [1, 2, 3],
    boundary: 'Encrypted video stream',
    gate: 'encrypted',
    lanes: [{ path: [0, 1, 2, 3], kinds: ['video', 'video', 'event'], every: 1.3, speed: 95, encrypt: true }],
    sentence: 'Cloud: cameras and sensors stay in your plant. Video crosses to the cloud as an encrypted stream, where inference, video storage and dashboards run.',
  },
};

/** Order the auto-cycle steps through. */
export const deployCycle: DeploymentId[] = ['on-prem', 'hybrid', 'cloud'];

/** Timing, in milliseconds unless noted. Listed in the delivery note. */
export const deployTiming = {
  /** Auto-cycle: time on each mode while the section is in view. */
  cycle: 5000,
  /** Delay between blocks starting their move, in pipeline order. */
  stagger: 80,
  /** One block's move from its old slot to its new one. */
  move: 760,
  /** Pause after the last block settles before packets start. */
  settle: 150,
  /** How long the blue tick on the boundary shows where a block crossed. */
  tick: 450,
  /** Lock flash when a packet bounces off the boundary. */
  lockFlash: 500,
};
