'use client';

import { LayoutGroup, motion } from 'framer-motion';
import { useState, type ReactNode } from 'react';
import { Section } from '@/components/ui/section';
import { SectionHeader } from '@/components/ui/section-header';
import { deployments, type DeploymentId } from '@/content/site';
import { cn } from '@/lib/utils';

const parts = ['Cameras and sensors', 'Inference', 'Video storage', 'Dashboards and reports'] as const;

/** Which side of the plant boundary each part of the system runs on, per deployment. */
const placement: Record<DeploymentId, { plant: number[]; cloud: number[]; crossing: string }> = {
  'on-prem': { plant: [0, 1, 2, 3], cloud: [], crossing: 'Nothing crosses the boundary' },
  hybrid: { plant: [0, 1, 2], cloud: [3], crossing: 'Events and reports only' },
  cloud: { plant: [0], cloud: [1, 2, 3], crossing: 'Encrypted video stream' },
};

function Zone({ title, ids, empty }: { title: string; ids: number[]; empty: string }) {
  return (
    <div className="flex min-h-[15.5rem] flex-col border border-ink/25 bg-sheet p-5">
      <p className="text-sm font-medium text-mute">{title}</p>
      <div className="mt-4 flex flex-1 flex-col gap-2">
        {ids.map((i) => (
          <motion.div
            key={parts[i]}
            layoutId={`part-${i}`}
            transition={{ type: 'spring', stiffness: 260, damping: 30 }}
            className="border border-ink bg-paper px-3.5 py-2.5 text-[0.9375rem] font-medium"
          >
            {parts[i]}
          </motion.div>
        ))}
        {ids.length === 0 && <p className="my-auto text-center text-[0.9375rem] text-mute">{empty}</p>}
      </div>
    </div>
  );
}

export default function Deployment({
  id = 'deployment',
  title = 'Your data stays where you decide.',
  children,
}: {
  id?: string;
  title?: string;
  /** Rendered under the diagram, e.g. security points and a link. */
  children?: ReactNode;
}) {
  const [active, setActive] = useState<DeploymentId>('hybrid');
  const current = deployments.find((d) => d.id === active)!;
  const place = placement[active];

  return (
    <Section id={id} name="Deployment" tone="sheet">
      <SectionHeader title={title} />
      <div className="grid gap-x-6 gap-y-12 lg:grid-cols-10">
        <div className="lg:col-span-4">
          <div role="radiogroup" aria-label="Deployment model" className="flex border border-ink/25">
            {deployments.map((d) => (
              <button
                key={d.id}
                type="button"
                role="radio"
                aria-checked={d.id === active}
                onClick={() => setActive(d.id)}
                className={cn(
                  'h-12 flex-1 border-l border-ink/25 text-[0.9375rem] font-medium transition-colors first:border-l-0',
                  d.id === active ? 'bg-ink text-white' : 'hover:bg-paper'
                )}
              >
                {d.label}
              </button>
            ))}
          </div>
          <div aria-live="polite" className="mt-8 min-h-[9rem]">
            <h3 className="title">{current.title}</h3>
            <p className="mt-3 max-w-[42ch] text-mute">{current.body}</p>
          </div>
        </div>

        <LayoutGroup>
          <div className="grid items-stretch gap-3 sm:grid-cols-[1fr_auto_1fr] lg:col-span-6">
            <Zone title="Inside your plant" ids={place.plant} empty="" />
            <div className="flex items-center justify-center sm:w-28 sm:flex-col">
              <span aria-hidden className={cn('hidden h-full w-px sm:block', active === 'on-prem' ? 'bg-ink/25' : 'bg-signal-deep')} />
              <span
                className={cn(
                  'osd my-3 px-2 py-2 text-center leading-snug',
                  active === 'on-prem' ? 'text-mute' : 'text-signal-deep'
                )}
              >
                {place.crossing}
              </span>
              <span aria-hidden className={cn('hidden h-full w-px sm:block', active === 'on-prem' ? 'bg-ink/25' : 'bg-signal-deep')} />
            </div>
            <Zone title="Cloud" ids={place.cloud} empty="Not used" />
          </div>
        </LayoutGroup>
      </div>
      {children && <div className="mt-16 lg:mt-24">{children}</div>}
    </Section>
  );
}
