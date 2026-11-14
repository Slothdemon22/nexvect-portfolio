export const site = {
  name: 'Nexvect',
  tagline: "Enabling what's next",
  url: 'https://nexvect.com',
  email: 'info@nexvect.com',
  description:
    'Nexvect monitors temperature and conditions across your site with environmental and temperature sensors, gateways and one live view. Tracking and camera modules add where people and assets are. Deploy on-prem, hybrid or cloud.',
} as const;

/**
 * Company facts for the footer. Each one is shown only when it has a value,
 * so fill these in when they are ready to publish.
 */
export const company: { legalName?: string; address?: string; linkedin?: string } = {};

/** What a contact-form enquiry is about. Routes the message to the right person. */
export const enquiryTypes = [
  { id: 'demo', label: 'A platform demo or pilot' },
  { id: 'services', label: 'Professional services' },
  { id: 'partnership', label: 'A partnership' },
  { id: 'other', label: 'Something else' },
] as const;

export type EnquiryId = (typeof enquiryTypes)[number]['id'];

/** Four facts shown under the hero. Replace with customer logos once there are some (see proof.ts). */
export const glance = [
  { title: 'Two kinds of sensor', body: 'Environmental sensors and dedicated temperature sensors, read by the same gateways.' },
  { title: 'Works with your CCTV', body: 'Camera modules run on the cameras you already own.' },
  { title: 'On-prem, hybrid or cloud', body: 'You decide where data is processed and stored.' },
  { title: 'Pilots in 2 to 6 weeks', body: 'On a real line, against success criteria agreed up front.' },
] as const;

/** Options shown as chips on the contact form. `id` is what links pass in `?interest=`. */
export const interests = [
  { id: 'environment', label: 'Temperature & environment' },
  { id: 'tracking', label: 'Asset & worker tracking' },
  { id: 'ppe', label: 'PPE & safety' },
  { id: 'sop', label: 'SOP compliance' },
  { id: 'zones', label: 'Restricted zones' },
  { id: 'flow', label: 'Flow & idle time' },
  { id: 'iot', label: 'IoT' },
  { id: 'cloud', label: 'Cloud' },
  { id: 'security', label: 'Cyber security' },
  { id: 'unsure', label: 'Not sure yet' },
] as const;

export type InterestId = (typeof interests)[number]['id'];

export const principles = [
  {
    title: 'Real-time',
    body: 'Detect issues as they happen, so downtime and incidents are caught before they grow.',
  },
  {
    title: 'Audit-ready',
    body: 'Build evidence trails for SOP compliance and safety programmes as the work happens.',
  },
  {
    title: 'Deployable',
    body: 'On-prem, hybrid or cloud. Designed for industrial environments, not lab conditions.',
  },
] as const;

export const values = [
  {
    title: 'Precision over complexity',
    body: 'We build what actually works on the shopfloor, not demos that look good in boardrooms.',
  },
  {
    title: 'Measurable outcomes',
    body: 'Every product is tied to a clear metric: incidents reduced, deviations caught, time saved.',
  },
  {
    title: 'Privacy by design',
    body: 'Our workforce tools surface operational insight without compromising individual privacy.',
  },
  {
    title: 'Industrial-grade reliability',
    body: 'We design for the harshest environments: dusty floors, poor lighting, unreliable networks.',
  },
] as const;

/** How the platform is built, from the floor up. `links` point at platform pages. */
export const architecture: {
  title: string;
  body: string;
  parts: { label: string; href?: string }[];
}[] = [
  {
    title: 'Sensors',
    body: 'Placed in rooms and stores, on equipment, or travelling with stock. Each one reports on its own.',
    parts: [{ label: 'Environmental sensor' }, { label: 'Temperature sensor' }],
  },
  {
    title: 'Gateways',
    body: 'Installed across the site. They hear every sensor in range and pass its readings on.',
    parts: [{ label: 'Temperature' }, { label: 'Signal strength (RSSI)' }, { label: 'Location' }],
  },
  {
    title: 'Platform',
    body: 'Turns readings into a live view of every sensor, a searchable record and alerts.',
    parts: [{ label: 'Live view' }, { label: 'Records' }, { label: 'Alerts' }],
  },
  {
    title: 'Modules',
    body: 'Tracking for people and assets, and camera AI on the CCTV you already own.',
    parts: [
      { label: 'Asset & Worker Tracking', href: '/platform/tracking' },
      { label: 'Workforce Monitoring', href: '/platform/workforce-monitoring' },
      { label: 'Process Compliance', href: '/platform/process-compliance' },
      { label: 'Surveillance & Security', href: '/platform/surveillance-security' },
    ],
  },
];

/** Security commitments. Every line restates something the product pages already promise. */
export const securityPoints = [
  {
    title: 'Clear data boundaries',
    body: 'On-prem, hybrid or cloud. You choose what is processed on site and what, if anything, leaves it.',
  },
  {
    title: 'Role-based access',
    body: 'People see the maps, feeds and reports their role needs, and nothing else.',
  },
  {
    title: 'Privacy by design',
    body: 'Workforce tools report on stations, flows and queues. They are built to find bottlenecks, not to rate individuals.',
  },
] as const;

/** How an engagement runs, in order. */
export const pilotPath = [
  {
    title: 'Discovery',
    time: 'Week 0',
    body: 'We map your cameras, sensors and PLC signals and agree what can be detected reliably.',
  },
  {
    title: 'Pilot',
    time: '2 to 6 weeks',
    body: 'One or two high-impact use cases, running on a real line in your facility.',
  },
  {
    title: 'Validate',
    time: 'End of pilot',
    body: 'We check accuracy and workflows against the success criteria agreed up front.',
  },
  {
    title: 'Scale',
    time: 'After sign-off',
    body: 'Roll out to more lines, areas and sites with a repeatable playbook.',
  },
] as const;

export const deployments = [
  {
    id: 'on-prem',
    label: 'On-prem',
    title: 'Video never leaves your network.',
    body: 'Inference, storage and dashboards run on servers inside the plant. The right choice when policy or latency rules out the cloud.',
  },
  {
    id: 'hybrid',
    label: 'Hybrid',
    title: 'Inference on site, visibility everywhere.',
    body: 'Models run at the plant. Only events and reports sync out, so teams can see every site from one place.',
  },
  {
    id: 'cloud',
    label: 'Cloud',
    title: 'Fastest to start.',
    body: 'Cameras stream to managed infrastructure. Good for pilots and for sites where the network and policy allow it.',
  },
] as const;

export type DeploymentId = (typeof deployments)[number]['id'];
