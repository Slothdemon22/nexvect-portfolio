import type { Metadata } from 'next';
import { PageIntro } from '@/components/layout/page-intro';
import { Section } from '@/components/ui/section';
import { enquiryTypes, interests, site, type EnquiryId, type InterestId } from '@/content/site';
import ContactForm from './contact-form';

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Book a demo or discuss a pilot with Nexvect. Tell us about your facility and what you want to monitor. We reply within one business day.',
  alternates: { canonical: `${site.url}/contact` },
};

const next = [
  { title: 'We reply within one business day', body: 'From a person on the team, not an auto-responder.' },
  { title: 'A short call', body: 'We learn about your lines, cameras and data, and what success looks like to you.' },
  { title: 'A pilot proposal', body: 'One or two use cases, a timeline and the criteria we will be measured against.' },
];

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ interest?: string; enquiry?: string }>;
}) {
  const { interest, enquiry } = await searchParams;
  const initialEnquiry = enquiryTypes.find((e) => e.id === enquiry)?.id as EnquiryId | undefined;
  const initial = interests.find((i) => i.id === interest)?.id as InterestId | undefined;

  return (
    <>
      <PageIntro
        title="Tell us about your floor."
        lead="Share your facility, your constraints and what success looks like. We will come back with a plan for a pilot."
      />

      <Section name="Contact">
        <div className="grid gap-x-6 gap-y-14 lg:grid-cols-10">
          <div className="lg:col-span-4 lg:pr-8">
            <h2 className="title">What happens next</h2>
            <ol className="mt-6 border-t border-ink/20">
              {next.map((step, i) => (
                <li key={step.title} className="flex gap-5 border-b border-ink/20 py-5">
                  <span className="flex size-[1.4375rem] shrink-0 items-center justify-center border border-ink text-[0.75rem] font-semibold tabular-nums">
                    {i + 1}
                  </span>
                  <div>
                    <p className="font-medium">{step.title}</p>
                    <p className="mt-1 text-[0.9375rem] text-mute">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>

            <p className="mt-10 text-[0.9375rem] text-mute">Prefer email?</p>
            <a href={`mailto:${site.email}`} className="display mt-1 inline-block text-d4 underline decoration-ink/30 underline-offset-[6px] hover:decoration-signal-deep">
              {site.email}
            </a>
          </div>

          <div className="lg:col-span-6">
            <ContactForm initialInterest={initial} initialEnquiry={initialEnquiry} />
          </div>
        </div>
      </Section>
    </>
  );
}
