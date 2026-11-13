import type { InterestId } from './site';

export type ServiceGlyph = 'vision' | 'iot' | 'cloud' | 'security';

export type Service = {
  slug: string;
  name: string;
  line: string;
  summary: string;
  glyph: ServiceGlyph;
  interest: InterestId;
  does: string[];
  engagements: { title: string; body: string }[];
  /** How this service ties into the products. */
  connects: string;
  /** Slugs of the platform parts this service underpins. */
  platform: string[];
  deployment: string;
};

export const services: Service[] = [
  {
    slug: 'computer-vision',
    name: 'Computer Vision',
    line: 'Systems that let machines interpret what cameras see, and act on it.',
    summary:
      'We deploy computer vision that turns visual data into decisions: real-time object detection, behaviour analysis and quality inspection at scale.',
    glyph: 'vision',
    interest: 'ppe',
    does: [
      'Person and object detection on existing CCTV and RTSP streams',
      'PPE and safety gear checks',
      'Activity and behaviour analysis',
      'Quality inspection on the line',
      'Anomaly and intrusion detection',
      'Model tuning for your lighting, camera angles and products',
    ],
    engagements: [
      {
        title: 'Camera audit',
        body: 'We review what your current cameras can see and what can be inferred from them reliably, before anything is built.',
      },
      {
        title: 'Models on your line',
        body: 'Detection is tuned on footage from your own floor and validated against accuracy targets agreed with you.',
      },
      {
        title: 'Run and maintain',
        body: 'Lines change. We monitor accuracy and retune the models as products, layouts and lighting move.',
      },
    ],
    connects:
      'Computer vision powers the three camera modules. It reads the floor for flow, verifies each SOP step and watches restricted zones.',
    platform: ['workforce-monitoring', 'process-compliance', 'surveillance-security'],
    deployment:
      'Models can run on servers inside the plant or at the edge next to the cameras, so video does not have to leave your network.',
  },
  {
    slug: 'iot',
    name: 'IoT',
    line: 'Your physical infrastructure, connected to systems that can reason about it.',
    summary:
      'Our IoT work connects machines, sensors and PLCs to digital systems for real-time monitoring, predictive maintenance and better operational decisions.',
    glyph: 'iot',
    interest: 'iot',
    does: [
      'Tags and gateways for workers, assets and environments',
      'Sensor and PLC data integration',
      'Real-time equipment and line monitoring',
      'Predictive maintenance signals',
      'Combining sensor data with vision and logs to find root causes',
      'Downtime drivers and leading indicators',
      'Dashboards and alerts for operations teams',
    ],
    engagements: [
      {
        title: 'Signal mapping',
        body: 'We list the data sources you already have and what each one can tell you, then fill only the gaps that matter.',
      },
      {
        title: 'Connected line',
        body: 'Sensor and PLC data flows into one place alongside camera events, so a stop can be traced to its cause.',
      },
      {
        title: 'Predict and prevent',
        body: 'Patterns that come before a failure are turned into early warnings for maintenance.',
      },
    ],
    connects:
      'IoT is the foundation of Asset & Worker Tracking: tags, gateways and the telemetry between them. Sensor readings also make the camera modules more certain.',
    platform: ['tracking', 'workforce-monitoring', 'process-compliance'],
    deployment:
      'Gateways sit on your plant network. Data can stay local, or selected signals can sync to the cloud for multi-site views.',
  },
  {
    slug: 'cloud',
    name: 'Cloud',
    line: 'Scalable environments, architected and managed around how you operate.',
    summary:
      'We design and run cloud environments for high availability, security and cost efficiency across hybrid and multi-cloud infrastructure.',
    glyph: 'cloud',
    interest: 'cloud',
    does: [
      'Cloud architecture and migration',
      'Hybrid setups that keep video and sensitive data on site',
      'High-availability design',
      'Cost monitoring and optimisation',
      'Multi-site rollouts from one platform',
      'Managed operations',
    ],
    engagements: [
      {
        title: 'Architecture review',
        body: 'We look at what should run where: on the plant floor, in your data centre or in the cloud, and why.',
      },
      {
        title: 'Build and migrate',
        body: 'Environments are set up as code, so a second site is a repeat of the first, not a new project.',
      },
      {
        title: 'Managed operations',
        body: 'We keep the platform available, patched and within budget, and report on it plainly.',
      },
    ],
    connects:
      'Cloud is how a pilot on one line becomes a programme across sites: one place for live maps, telemetry, events and reports.',
    platform: ['tracking', 'workforce-monitoring', 'process-compliance', 'surveillance-security'],
    deployment:
      'Hybrid and multi-cloud are supported. Role-based access and clear data boundaries decide what leaves the plant.',
  },
  {
    slug: 'cyber-security',
    name: 'Cyber Security',
    line: 'End-to-end protection for the systems your operation depends on.',
    summary:
      'We safeguard digital assets with threat detection, vulnerability assessment, incident response and compliance enforcement.',
    glyph: 'security',
    interest: 'security',
    does: [
      'Threat detection and monitoring',
      'Vulnerability assessment',
      'Incident response',
      'Compliance enforcement',
      'Role-based access and data boundaries',
      'Securing camera, sensor and plant networks',
    ],
    engagements: [
      {
        title: 'Assessment',
        body: 'We find the weak points across IT and the plant network and rank them by real risk.',
      },
      {
        title: 'Harden and monitor',
        body: 'Fix what matters first, then keep watch so new threats are caught early.',
      },
      {
        title: 'Respond',
        body: 'When something happens there is a plan, an owner and a record of what was done.',
      },
    ],
    connects:
      'Every Nexvect deployment puts cameras and sensors on a network. Security is built in so the system that watches the plant cannot become a way into it.',
    platform: ['surveillance-security'],
    deployment:
      'Controls are applied wherever the system runs: on-prem servers, edge devices and cloud accounts alike.',
  },
];

export const getService = (slug: string) => services.find((s) => s.slug === slug);
