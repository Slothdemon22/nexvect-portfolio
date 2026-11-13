import type { ScenarioId } from './scenarios';
import type { InterestId } from './site';

export type ProductVisual = 'livemap' | 'heatmap' | 'sop' | 'perimeter';

export type PlatformItem = {
  slug: string;
  /** The core is the tag-tracking platform; modules add camera AI on top of it. */
  tier: 'core' | 'module';
  name: string;
  /** One line, used in lists and metadata. */
  line: string;
  summary: string;
  /** The three points from the original site. */
  points: string[];
  visual: ProductVisual;
  /** Which scenarios of the live feed belong to this product. */
  scenarios: ScenarioId[];
  interest: InterestId;
  /** Heading for the `detects` list. Defaults to "What it detects". */
  detectsLabel?: string;
  detects: string[];
  /** Optional breakdown of the hardware or parts that make up the product. */
  kinds?: { name: string; title: string; items: { title: string; body: string }[] };
  outputs: { title: string; body: string }[];
  /** Heading over the `needs` list. Defaults to "Starts with what you already have." */
  needsTitle?: string;
  needs: string[];
  note: { title: string; body: string };
  services: string[];
  /** Real, published specifications only. The table is hidden while this is empty. */
  specs?: { label: string; value: string }[];
};

export const platform: PlatformItem[] = [
  {
    slug: 'tracking',
    tier: 'core',
    name: 'Asset & Worker Tracking',
    line: 'Know where every person, asset and reading is, on one live map.',
    summary:
      'Tags on workers, assets and equipment are detected by gateways across the site. Each tag is also a sensor, so position and readings arrive together as live telemetry.',
    points: [
      'Live position of people and assets on a map of the whole site',
      'Worker, asset and environmental tags read by the same gateways',
      'Telemetry from every tag: location, signal strength (RSSI), temperature and more',
    ],
    visual: 'livemap',
    scenarios: ['tags'],
    interest: 'tracking',
    detectsLabel: 'What it tracks',
    detects: [
      'Where each worker is, by zone and on the map',
      'Where each tagged asset is, and where it was last seen',
      'Temperature and other conditions wherever an environmental tag is placed',
      'Signal strength (RSSI) from every tag to every gateway in range',
      'Movement between zones over a shift',
      'Tags that go quiet or leave the covered area',
    ],
    kinds: {
      name: 'The tags',
      title: 'One tag, three jobs.',
      items: [
        {
          title: 'Worker tag',
          body: 'Worn by employees. Reports where each person is on site, so teams can be located and accounted for.',
        },
        {
          title: 'Asset tag',
          body: 'Attached to tools, equipment, pallets and materials. Reports location and RSSI, so nothing has to be searched for.',
        },
        {
          title: 'Environmental tag',
          body: 'Placed in rooms, on machines or with stock. Sends temperature, RSSI and other readings along with its position.',
        },
      ],
    },
    outputs: [
      {
        title: 'Live map',
        body: 'The entire site on one screen, with every worker, asset and environmental tag at its current position.',
      },
      {
        title: 'Telemetry stream',
        body: 'Every reading from every tag, kept as data you can search, chart and export.',
      },
      {
        title: 'Alerts',
        body: 'Set rules on position and readings. The right person is told when a tag crosses a line or a value goes out of range.',
      },
    ],
    needsTitle: 'What goes on site.',
    needs: [
      'Gateways installed across the areas you want covered',
      'Tags for the workers, assets and locations you want to follow',
      'A floor plan, so gateways and zones can be placed on the map',
    ],
    note: {
      title: 'A tag is also a sensor',
      body: 'Tags do more than announce that they are there. Each one sends telemetry, so the same hardware that locates an asset can also report the conditions around it.',
    },
    services: ['iot', 'cloud'],
  },
  {
    slug: 'workforce-monitoring',
    tier: 'module',
    name: 'Smart Workforce Monitoring',
    line: 'See how work really flows across the floor, and where it gets stuck.',
    summary:
      'Visibility into utilisation and bottlenecks. It measures flow, not people, so supervisors fix the line instead of policing it.',
    points: [
      'Track activity and productivity across stations',
      'Detect idle time and inefficiencies',
      'Check safety compliance: helmets, vests and other gear',
    ],
    visual: 'heatmap',
    scenarios: ['flow', 'ppe'],
    interest: 'flow',
    detects: [
      'Station occupancy and utilisation through a shift',
      'Idle time and waiting on parts or people',
      'Queues and bottlenecks building between stations',
      'Movement paths across aisles and work areas',
      'Helmets, vests and other required safety gear',
      'Crowding and understaffed areas',
    ],
    outputs: [
      {
        title: 'Floor heat-maps',
        body: 'Where time is spent and where it is lost, by station, line and shift.',
      },
      {
        title: 'Bottleneck alerts',
        body: 'A supervisor hears about a queue while it is forming, not in next week’s report.',
      },
      {
        title: 'Shift summaries',
        body: 'Utilisation and safety compliance for every shift, ready to compare across lines and sites.',
      },
    ],
    needs: [
      'Existing CCTV or RTSP cameras that cover the stations you care about',
      'A floor layout, so camera views can be mapped to stations',
      'Optional: PLC or line data to tie activity to output',
    ],
    note: {
      title: 'Bottlenecks, not individuals',
      body: 'The product is privacy-aware by design. It reports on stations, flows and queues. It is built to answer “where is the line losing time?”, not “who is slow?”.',
    },
    services: ['computer-vision', 'iot'],
  },
  {
    slug: 'process-compliance',
    tier: 'module',
    name: 'Process Compliance System',
    line: 'Know that every step of the SOP was done, in order, with evidence.',
    summary:
      'SOP verification with evidence capture, escalation paths and audit-ready reports. Deviations surface while there is still time to correct them.',
    points: [
      'Verify that SOPs are followed correctly',
      'Detect deviations in real time',
      'Reduce operational errors',
    ],
    visual: 'sop',
    scenarios: ['sop'],
    interest: 'sop',
    detects: [
      'Each SOP step as it is performed at the station',
      'Skipped steps and steps done out of order',
      'Steps that take far longer or shorter than expected',
      'Missing tools, parts or checks at a step',
      'Deviations that repeat across shifts or operators',
    ],
    outputs: [
      {
        title: 'Guided workflows',
        body: 'Standardise how a procedure is executed, with the system confirming each step.',
      },
      {
        title: 'Evidence capture',
        body: 'A short clip and timestamp for every verified step and every deviation.',
      },
      {
        title: 'Audit-ready reports',
        body: 'Compliance by line, shift and procedure, with the evidence one click away.',
      },
    ],
    needs: [
      'A camera with a clear view of the station where the procedure happens',
      'The written SOP, so each step can be defined and verified',
      'Optional: sensor or PLC signals such as torque, scans and weights to confirm steps',
    ],
    note: {
      title: 'Escalation that fits your floor',
      body: 'You decide what happens on a deviation: a prompt at the station, a message to the supervisor, or a hold on the batch. The system follows your escalation path.',
    },
    services: ['computer-vision', 'iot'],
  },
  {
    slug: 'surveillance-security',
    tier: 'module',
    name: 'Intelligent Surveillance & Security',
    line: 'Cameras that raise the alarm themselves, tied into your security workflow.',
    summary:
      'Detect anomalies, unauthorised access and risky activity in real time, integrated with your security workflows and backed by cyber security for the system itself.',
    points: [
      'AI-based anomaly detection',
      'Unauthorised access detection',
      'Integrated cybersecurity layers',
    ],
    visual: 'perimeter',
    scenarios: ['zones'],
    interest: 'zones',
    detects: [
      'People entering restricted or hazardous zones',
      'Access outside permitted hours',
      'Perimeter breaches and tailgating at gates',
      'Unusual activity compared with the normal pattern for an area',
      'Cameras that go offline, get blocked or are moved',
    ],
    outputs: [
      {
        title: 'Real-time alerts',
        body: 'The right person is told within seconds, with a frame of what the camera saw.',
      },
      {
        title: 'Incident timeline',
        body: 'Every event is logged with video evidence, ready for investigation.',
      },
      {
        title: 'Hardened by default',
        body: 'Role-based access and clear data boundaries protect the feeds and the system that watches them.',
      },
    ],
    needs: [
      'Cameras covering gates, perimeter and the zones you want protected',
      'A site plan marking restricted areas and permitted hours',
      'Optional: access-control or alarm systems to integrate with',
    ],
    note: {
      title: 'Physical and digital, together',
      body: 'A surveillance system is only as trustworthy as its own security. Deployments include the cyber security layers that keep feeds, models and alerts from being tampered with.',
    },
    services: ['computer-vision', 'cyber-security'],
  },
];

export const core = platform.find((p) => p.tier === 'core')!;
export const modules = platform.filter((p) => p.tier === 'module');
export const getPlatformItem = (slug: string) => platform.find((p) => p.slug === slug);
