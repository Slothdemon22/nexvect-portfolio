export type ScenarioId = 'climate' | 'tags' | 'ppe' | 'sop' | 'zones' | 'flow';

export type Scenario = {
  id: ScenarioId;
  label: string;
  /** Camera name shown in the feed's on-screen display. */
  cam: string;
  /** Plain-language description of what the feed is showing. */
  caption: string;
  /** Result line under the caption. */
  outcome: { tone: 'ok' | 'alert'; text: string };
  /** The same outcome as a short notification, for the hero stage. */
  toast: { title: string; detail: string };
  /** Horizontal pan of the zoomed scene on small screens, as % of scene width. */
  pan: number;
  /** Seconds the scenario stays up when the feed is rotating. Defaults to 7. */
  hold?: number;
};

export const scenarios: Scenario[] = [
  {
    id: 'climate',
    label: 'Temperature',
    cam: 'Sensor view · cold store',
    caption:
      'A temperature sensor watches the cold room. An environmental sensor rides the pallet, reporting temperature, signal strength and location.',
    outcome: { tone: 'alert', text: 'The door is left open. The room crosses its limit and the alert goes out.' },
    toast: { title: 'Cold room above 8.0°C', detail: 'Door left open. Supervisor notified.' },
    pan: -30,
    hold: 20,
  },
  {
    id: 'tags',
    label: 'Live tracking',
    cam: 'Tag overlay · line 2',
    caption: 'Tags on people, assets and equipment report to gateways. Position and readings arrive as live telemetry.',
    outcome: { tone: 'alert', text: 'Environmental sensor E-03 reads high at the machine. Maintenance is told.' },
    toast: { title: 'E-03 reads 38.2°C', detail: 'Maintenance notified' },
    pan: -41,
  },
  {
    id: 'ppe',
    label: 'PPE & safety',
    cam: 'Camera 04 · line 2',
    caption: 'Every person in view is checked for a helmet and vest, on every frame.',
    outcome: { tone: 'alert', text: 'One helmet missing. The shift supervisor is told straight away.' },
    toast: { title: 'Helmet missing, line 2', detail: 'Supervisor notified' },
    pan: -41,
  },
  {
    id: 'sop',
    label: 'SOP compliance',
    cam: 'Camera 04 · station B',
    caption: 'Each step of the procedure is verified as the operator performs it.',
    outcome: { tone: 'alert', text: 'Step 5 was skipped. The deviation is logged with a video clip.' },
    toast: { title: 'Step 5 skipped, station B', detail: 'Clip saved as evidence' },
    pan: -41,
  },
  {
    id: 'zones',
    label: 'Restricted zones',
    cam: 'Camera 04 · robot cell',
    caption: 'Hazardous and restricted areas are drawn once, then watched around the clock.',
    outcome: { tone: 'alert', text: 'Someone crossed into zone B. Security has the frame.' },
    toast: { title: 'Entry to zone B', detail: 'Security notified' },
    pan: -47.3,
  },
  {
    id: 'flow',
    label: 'Flow & idle time',
    cam: 'Camera 04 · line 2',
    caption: 'Station activity becomes a live picture of where the line is flowing and where it waits.',
    outcome: { tone: 'alert', text: 'Station B is waiting on parts. A queue is building upstream.' },
    toast: { title: 'Queue building, station B', detail: 'Waiting on parts for 4 min' },
    pan: -12,
  },
];

export const getScenario = (id: ScenarioId) => scenarios.find((s) => s.id === id)!;

/* ───────── Hero digital twin: one timeline, one camera ─────────
   The hero plays one continuous take through a small facility. Each tab is a
   chapter on that timeline. Tune timings and camera targets here; the scene
   reads everything from this file.

   Camera targets are world points on the facility floor, in metres:
   x runs along the front wall (0 = dry store, 40 = robot cell),
   y runs back to front (0 = back wall, 24 = front), and zoom is relative to
   the wide shot that fits the whole facility. */

export type TwinCamera = { x: number; y: number; zoom: number };

export type TwinChapterId = 'open' | Exclude<ScenarioId, 'flow'> | 'outro';

export type TwinChapter = {
  id: TwinChapterId;
  /** Seconds on the loop. */
  start: number;
  end: number;
  /** Where the camera settles for this chapter. */
  camera: TwinCamera;
  /** When the alert lands on the phone, and when it clears. */
  alert?: { at: number; until: number; title: string; detail: string };
  /** The moment shown as a still frame with reduced motion. */
  still: number;
};

export const twinTimeline = {
  /** Length of one pass, in seconds. */
  loop: 46,
  /** Where each later pass picks up: the cold open plays once, then the camera glides back into chapter 1. */
  loopTo: 3,
  /** Seconds the camera takes to fly to a chapter when its tab is chosen. */
  flight: 1.2,
  /** Extra zoom on small screens, so the camera stays tight on the action. */
  mobileZoom: 1.55,
  chapters: [
    { id: 'open', start: 0, end: 3, camera: { x: 20, y: 12, zoom: 0.92 }, still: 2.9 },
    {
      id: 'climate',
      start: 3,
      end: 13,
      camera: { x: 15, y: 6, zoom: 1.75 },
      alert: { at: 9.0, until: 11.6, title: 'Cold room above 8.0°C', detail: 'Door left open. Supervisor notified.' },
      still: 9.6,
    },
    {
      id: 'tags',
      start: 13,
      end: 21,
      camera: { x: 16, y: 15, zoom: 1.45 },
      alert: { at: 18.6, until: 20.8, title: 'E-03 reads 38.2°C', detail: 'Maintenance notified' },
      still: 19.2,
    },
    {
      id: 'ppe',
      start: 21,
      end: 29,
      camera: { x: 16, y: 16.5, zoom: 1.7 },
      alert: { at: 25.0, until: 28.8, title: 'Helmet missing, line 2', detail: 'Supervisor notified' },
      still: 25.6,
    },
    {
      id: 'sop',
      start: 29,
      end: 37,
      camera: { x: 14, y: 17.5, zoom: 2.5 },
      alert: { at: 35.0, until: 36.8, title: 'Step 5 skipped, station B', detail: 'Clip saved as evidence' },
      still: 35.5,
    },
    {
      id: 'zones',
      start: 37,
      end: 43,
      camera: { x: 34.5, y: 17.5, zoom: 2.0 },
      alert: { at: 40.7, until: 42.8, title: 'Entry to zone B', detail: 'Security notified' },
      still: 41.2,
    },
    { id: 'outro', start: 43, end: 46, camera: { x: 20, y: 12, zoom: 0.92 }, still: 45.6 },
  ] as TwinChapter[],
};
