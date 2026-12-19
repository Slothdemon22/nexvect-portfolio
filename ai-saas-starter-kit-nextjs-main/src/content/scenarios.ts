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
