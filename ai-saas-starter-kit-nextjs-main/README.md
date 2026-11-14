# Nexvect website

Company site for Nexvect: AI for the factory floor (computer vision, IoT, cloud and cyber security).

Next.js 15 (App Router), React 19, Tailwind CSS 4, Framer Motion.

## Run it

```bash
pnpm install
pnpm dev
```

| Command | What it does |
|---|---|
| `pnpm build` / `pnpm start` | Production build and server |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | TypeScript, no emit |
| `pnpm check:links [url]` | Crawls a running copy of the site and fails on any broken page or internal link |

CI (`.github/workflows/ci.yml`) runs lint, typecheck, build and the link check on every push.

## How the site is organised

**One platform, with modules.** Environmental & Temperature Monitoring (environmental sensors, temperature
sensors, gateways, live view) is the core. Asset & Worker Tracking and the three camera modules (Workforce
Monitoring, Process Compliance, Surveillance & Security) sit on top. Professional services are sold separately.

The hero animation is a simulation: `src/lib/climate-sim.ts` describes one 20-second story as functions of time
(door, cold-room temperature, the pallet's sensor), and `src/components/feed/climate-scene.tsx` draws the scene
and chart from it. Change the story there and the picture and the numbers stay in step.

| Path | What it holds |
|---|---|
| `src/content/nav.ts` | The site structure. Header, mobile menu, footer and sitemap are all generated from it. |
| `src/content/platform.ts` | The core platform and its modules (`tier: 'core' \| 'module'`). |
| `src/content/industries.ts` | Industry pages: use cases and which part of the platform answers each. |
| `src/content/services.ts` | Professional services. |
| `src/content/proof.ts` | Customers, quotes, certifications, hardware specs. **Empty on purpose**, see below. |
| `src/content/site.ts`, `faqs.ts`, `team.ts`, `scenarios.ts` | Company facts, FAQ, founders, live-feed scenarios. |
| `src/components/ui/` | Shared building blocks: `Section`, `SectionHeader`, `ColumnGrid`, `CheckList`, `LinkRows`, `SubNav`, `Callout`. |
| `src/components/sections/` | Page sections assembled from those blocks. |
| `src/components/feed/` | The code-drawn visuals: the floor scene and the four product visuals. |
| `src/app/(site)/` | Routes. |

### Page templates

- **Overview** (`/platform`, `/industries`, `/services`): intro, the list, platform or deployment band, getting started.
- **Detail** (`/platform/[slug]`, `/industries/[slug]`, `/services/[slug]`, `/platform/security`): intro, sticky
  in-page navigation, sections in a fixed order. A section with no content is skipped, never reordered.
- **Simple** (`/about`, `/contact`, `/privacy`, `/terms`).

Adding a module, industry or service is one new object in its content file. The page, menu entry, footer link,
sitemap entry and share image follow from it.

### Layout rules

- Section padding comes only from `Section`. Do not add vertical padding around it.
- A section opens with `SectionHeader`; it sets the one gap between heading and content.
- "A few things side by side" is always `ColumnGrid` (2, 3 or 4 columns).
- Sub-headings use the `title` utility; headings use `display` with `text-d1` to `text-d4`.
- The primary action is "Book a demo" everywhere (service pages use "Talk to us").

## Proof (customers, specs, certifications)

`src/content/proof.ts` starts empty. The logo bar under the hero, the certification row on the security page and
the specification table on platform pages render nothing until it has entries. Add real content only; do not
add placeholders. Company legal name, address and LinkedIn page go in `company` in `src/content/site.ts` and
appear in the footer once set.

## Contact form

The form posts to `/api/contact`, which sends an email through Resend (or SMTP as a fallback). Copy
`.env.example` to `.env.local` and fill it in:

| Variable | Purpose |
|---|---|
| `RESEND_SECRET_KEY` | Resend API key |
| `CONTACT_FROM_EMAIL` | Verified sender address |
| `CONTACT_TO_EMAIL` | Where enquiries arrive (defaults to `info@nexvect.com`) |

Without these the form shows a clear "email is not set up" message instead of failing silently. The endpoint has a
honeypot field and a small in-memory rate limit (5 messages per address per 10 minutes).

## Before launch

Draft copy that needs a human review:

- `src/content/team.ts`: founder bios, written from job titles.
- `src/content/industries.ts`: all three industry pages.
- `src/app/(site)/platform/security/page.tsx`: the security page.
- `src/app/(site)/privacy/page.tsx` and `terms/page.tsx`: need a legal review. The terms name no company entity or governing law.

The feed and product visuals are illustrations with made-up IDs and readings, and are labelled as such on the page.
