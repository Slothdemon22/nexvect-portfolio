import type { Metadata } from 'next';
import { LegalPage } from '@/components/layout/legal-page';
import { site } from '@/content/site';

export const metadata: Metadata = {
  title: 'Privacy',
  description: 'How the Nexvect website handles the information you send us.',
  alternates: { canonical: `${site.url}/privacy` },
};

/**
 * DRAFT: written to match what this website does today. It is not legal
 * advice and should be reviewed before launch.
 */
export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy"
      lead="What this website collects, why, and what you can ask us to do with it."
      updated="November 2026"
    >
      <h2>Who we are</h2>
      <p>
        This website is run by Nexvect. If you have a question about this page or about your data, write to{' '}
        <a href={`mailto:${site.email}`}>{site.email}</a>.
      </p>

      <h2>What we collect</h2>
      <p>
        The site has no accounts, no payments and no advertising trackers. The only personal information we
        receive is what you choose to send through the contact form:
      </p>
      <ul>
        <li>your name, work email address, company and, if you give them, your job title and phone number</li>
        <li>the topics you say you are interested in</li>
        <li>whatever you write in your message</li>
      </ul>
      <p>
        Like any website, our hosting provider keeps standard server logs, such as IP address and browser type,
        for security and reliability.
      </p>

      <h2>How we use it</h2>
      <p>
        We use contact form details to reply to you and to follow up on the conversation you started. We do not
        sell your information and we do not add you to a mailing list.
      </p>

      <h2>Who handles it for us</h2>
      <p>
        Contact form messages are delivered to our inbox by an email delivery service. Our website is served by a
        hosting provider. These companies process the information only to provide that service to us.
      </p>

      <h2>How long we keep it</h2>
      <p>
        We keep enquiries for as long as the conversation is active and for a reasonable period afterwards. You
        can ask us to delete them sooner.
      </p>

      <h2>Your choices</h2>
      <p>
        You can ask us for a copy of the personal information we hold about you, ask us to correct it, or ask us
        to delete it. Write to <a href={`mailto:${site.email}`}>{site.email}</a> and we will respond.
      </p>

      <h2>Our products</h2>
      <p>
        This page covers the website only. Nexvect products run in customer facilities and process video and
        sensor data on behalf of those customers. How that data is handled is set out in the agreement for each
        deployment.
      </p>

      <h2>Changes</h2>
      <p>If this policy changes, we will update this page and the date at the top.</p>
    </LegalPage>
  );
}
