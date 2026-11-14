import type { ScenarioId } from './scenarios';
import type { InterestId } from './site';

export type IndustryGlyph = 'factory' | 'warehouse' | 'cold';

export type Industry = {
  slug: string;
  name: string;
  line: string;
  summary: string;
  glyph: IndustryGlyph;
  interest: InterestId;
  /** Scenarios of the live feed that fit this industry. */
  scenarios: ScenarioId[];
  /** What teams in this industry want to know, and which part of Nexvect answers it. */
  useCases: { title: string; body: string; answer: string; href: string }[];
  /** Platform parts typically deployed, by slug. */
  platform: string[];
  services: string[];
};

const tracking = '/platform/tracking';
const sensors = '/platform/environmental-monitoring';

/**
 * DRAFT COPY: written only from capabilities described elsewhere on the site
 * (environmental and temperature sensors, alerts, tag tracking, the camera modules). It makes
 * no regulatory or performance claims. Review before launch.
 */
export const industries: Industry[] = [
  {
    slug: 'cold-chain-pharma',
    name: 'Cold chain & pharma',
    line: 'Temperature in every room on record, and an alert the moment a reading drifts.',
    summary:
      'Temperature sensors report from stores and cold rooms. Environmental sensors travel with stock and report where they are. Camera modules verify handling procedures.',
    glyph: 'cold',
    interest: 'environment',
    scenarios: ['climate', 'sop', 'zones'],
    useCases: [
      {
        title: 'Monitor temperature in every room and store',
        body: 'A temperature sensor in each space reports continuously. Environmental sensors travel with stock and report where they are.',
        answer: 'Temperature sensors',
        href: sensors,
      },
      {
        title: 'Be told when a reading goes out of range',
        body: 'Set rules on readings. The right person is alerted when a value crosses the limit you chose.',
        answer: 'Alerts',
        href: sensors,
      },
      {
        title: 'Keep a record of every reading',
        body: 'Readings from every tag are kept as data that can be searched, charted and exported.',
        answer: 'Records',
        href: sensors,
      },
      {
        title: 'Locate stock and equipment',
        body: 'Asset tags show which room each tagged item is in, without a manual search.',
        answer: 'Asset tags',
        href: tracking,
      },
      {
        title: 'Verify handling procedures',
        body: 'Each step of a procedure is confirmed on camera as it is performed, with evidence kept for audits.',
        answer: 'Process Compliance',
        href: '/platform/process-compliance',
      },
      {
        title: 'Control who enters storage areas',
        body: 'Restricted rooms are watched continuously, with an alert on entry outside what is permitted.',
        answer: 'Surveillance & Security',
        href: '/platform/surveillance-security',
      },
    ],
    platform: ['environmental-monitoring', 'tracking', 'process-compliance'],
    services: ['iot', 'cyber-security'],
  },
  {
    slug: 'manufacturing',
    name: 'Manufacturing',
    line: 'Where people and tools are, and whether the line runs to procedure.',
    summary:
      'Temperature and conditions at machines and stores, a live map of people and assets, and camera modules that check safety gear, verify procedures and watch hazardous zones.',
    glyph: 'factory',
    interest: 'tracking',
    scenarios: ['climate', 'tags', 'ppe', 'sop', 'zones'],
    useCases: [
      {
        title: 'Find tools, jigs and work-in-progress',
        body: 'Asset tags report where each item is and where it was last seen, so nothing has to be searched for.',
        answer: 'Asset tags',
        href: tracking,
      },
      {
        title: 'Know who is on the floor, and where',
        body: 'Worker tags place each person on the map by zone, so teams can be located and accounted for.',
        answer: 'Worker tags',
        href: tracking,
      },
      {
        title: 'Watch conditions at machines and stores',
        body: 'Environmental and temperature sensors report from wherever they are placed, with an alert when a reading crosses its limit.',
        answer: 'Environmental monitoring',
        href: sensors,
      },
      {
        title: 'Check helmets, vests and safety gear',
        body: 'Every person in view of a camera is checked, and a supervisor is told when something is missing.',
        answer: 'Workforce Monitoring',
        href: '/platform/workforce-monitoring',
      },
      {
        title: 'Verify procedures step by step',
        body: 'Each SOP step is confirmed as it happens. Skipped steps are flagged with a video clip as evidence.',
        answer: 'Process Compliance',
        href: '/platform/process-compliance',
      },
      {
        title: 'Keep people out of hazardous zones',
        body: 'Restricted areas are drawn once and watched continuously, with an alert the moment someone enters.',
        answer: 'Surveillance & Security',
        href: '/platform/surveillance-security',
      },
    ],
    platform: ['environmental-monitoring', 'tracking', 'process-compliance', 'surveillance-security'],
    services: ['computer-vision', 'iot'],
  },
  {
    slug: 'warehousing-logistics',
    name: 'Warehousing & logistics',
    line: 'Every pallet, cage and vehicle on the map, and every person accounted for.',
    summary:
      'Sensors watch temperature in stores and with stock in transit. Tags show where stock, equipment and staff are, and camera modules cover queues, docks and gates.',
    glyph: 'warehouse',
    interest: 'tracking',
    scenarios: ['climate', 'tags', 'flow', 'zones'],
    useCases: [
      {
        title: 'Watch temperature in stores and in transit',
        body: 'Temperature sensors cover each store. Environmental sensors ride with stock and report the reading and where it was taken.',
        answer: 'Environmental monitoring',
        href: sensors,
      },
      {
        title: 'Locate pallets, cages and equipment',
        body: 'Asset tags show the current position of each tagged item, and where it was last seen if it has left coverage.',
        answer: 'Asset tags',
        href: tracking,
      },
      {
        title: 'See where staff are across the site',
        body: 'Worker tags place people on the live map by zone, across aisles, docks and yards with gateway coverage.',
        answer: 'Worker tags',
        href: tracking,
      },
      {
        title: 'Follow movement between zones',
        body: 'Telemetry is kept as a record, so movement over a shift can be searched, charted and exported.',
        answer: 'Telemetry',
        href: tracking,
      },
      {
        title: 'Spot queues and idle areas',
        body: 'Camera views become a picture of where work is flowing and where it is waiting.',
        answer: 'Workforce Monitoring',
        href: '/platform/workforce-monitoring',
      },
      {
        title: 'Secure docks, gates and restricted aisles',
        body: 'Entry to restricted areas and access outside permitted hours raise an alert with a frame of what was seen.',
        answer: 'Surveillance & Security',
        href: '/platform/surveillance-security',
      },
    ],
    platform: ['environmental-monitoring', 'tracking', 'surveillance-security'],
    services: ['iot', 'cloud'],
  },
];

export const getIndustry = (slug: string) => industries.find((i) => i.slug === slug);
