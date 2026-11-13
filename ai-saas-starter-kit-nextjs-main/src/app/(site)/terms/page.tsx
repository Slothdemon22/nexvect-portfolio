import type { Metadata } from 'next';
import { LegalPage } from '@/components/layout/legal-page';
import { site } from '@/content/site';

export const metadata: Metadata = {
  title: 'Terms',
  description: 'The terms that apply to using the Nexvect website.',
  alternates: { canonical: `${site.url}/terms` },
};

/**
 * DRAFT: plain-language website terms. Not legal advice. It names no governing
 * law or company entity because those have not been supplied; add them, and
 * have this reviewed, before launch.
 */
export default function TermsPage() {
  return (
    <LegalPage title="Terms" lead="The terms that apply when you use this website." updated="November 2026">
      <h2>About these terms</h2>
      <p>
        These terms cover your use of this website. They do not cover Nexvect products or services, which are supplied
        under a separate written agreement with each customer.
      </p>

      <h2>Using the site</h2>
      <p>
        You may browse the site and share links to it. Please do not try to disrupt it, gain access to parts that are
        not public, or use it to send unlawful or misleading material through the contact form.
      </p>

      <h2>Content</h2>
      <p>
        The text, design, illustrations and software on this site belong to Nexvect or are used with permission. The
        product illustrations are simulated and are there to explain how the products work; they are not recordings of
        a customer site.
      </p>

      <h2>Information on the site</h2>
      <p>
        We work to keep this site accurate, but it is general information and may change without notice. It is not an
        offer or a specification. What a deployment includes is set out in the agreement for that deployment.
      </p>

      <h2>Links to other sites</h2>
      <p>Where we link to other websites, we are not responsible for their content or how they handle your data.</p>

      <h2>Privacy</h2>
      <p>
        How we handle information you send us is described in our <a href="/privacy">privacy policy</a>.
      </p>

      <h2>Contact</h2>
      <p>
        Questions about these terms can be sent to <a href={`mailto:${site.email}`}>{site.email}</a>.
      </p>
    </LegalPage>
  );
}
