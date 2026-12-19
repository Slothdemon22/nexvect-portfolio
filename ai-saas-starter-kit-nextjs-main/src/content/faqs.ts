/** An optional small animated drawing shown under the answer (components/faq/visuals.tsx). */
export type FaqVisual = 'sensors' | 'tag' | 'pilot';
export type Faq = { q: string; a: string; visual?: FaqVisual };

export const faqs: readonly Faq[] = [
  {
    q: 'What industries do you work with?',
    a: 'We build AI-enabled solutions for manufacturing and industrial operations, including facilities that need safety monitoring, process compliance and real-time operational visibility.',
  },
  {
    q: 'What is the difference between the two sensors?',
    a: 'The environmental sensor sends temperature together with signal strength (RSSI) and location, so you know the reading and where it was taken. The temperature sensor is dedicated to temperature alone. Both report through the same gateways to the same live view.',
    visual: 'sensors',
  },
  {
    q: 'How does tag tracking work?',
    a: 'A tag is placed on an asset or worn by a worker, and gateways across the site detect it. Each tag sends telemetry such as location and signal strength (RSSI), and it appears on a live map of the site alongside the environmental sensors.',
    visual: 'tag',
  },
  {
    q: 'Can Nexvect work with our existing cameras and sensors?',
    a: 'Yes. We integrate with common CCTV and RTSP camera setups and with IoT and PLC data sources. During discovery we map the signals you have and define what can be inferred reliably.',
  },
  {
    q: 'How long does a pilot take?',
    a: 'Most pilots take 2 to 6 weeks depending on scope. We start with one or two high-impact use cases, validate accuracy and workflows, then expand to more lines and areas.',
    visual: 'pilot',
  },
  {
    q: 'Do you deploy on-premise?',
    a: 'Yes. We support on-prem, hybrid and cloud deployments depending on your security and latency requirements.',
  },
  {
    q: 'How do we get started?',
    a: 'Book a demo from the contact page. We align on goals, confirm feasibility in your environment and propose a pilot plan with clear success criteria.',
  },
];
