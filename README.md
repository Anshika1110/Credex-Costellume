# Costellume

Costellume is an LLM cost optimizer for developers and founders. It estimates
workload costs, compares model options and explains potential savings.

Live optimizer at https://credex-costellume.vercel.app/optimizer.

## Quick start

Install Node.js 24 and run

```powershell
npm.cmd ci
npm.cmd run dev
```

Open http://localhost:3000/optimizer. Manual workload entry and the
server-side estimate endpoint work without external accounts. The example
button loads illustrative workloads and lets you restore your previous form.
The landing page includes an interactive preview with illustrative workloads.
The optimizer adapts to narrow screens and includes a collapsible workspace
guide on smaller displays. Estimates are calculated by `POST /api/estimate`;
editing inputs clears outdated results.

Run checks with `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd test`
and `npm.cmd run build`.

## Enable plain-English intake

1. Create a Supabase project and run
   `supabase/migrations/202612180001_intake_guard.sql` in its SQL editor.
2. Create a dedicated OpenAI API project key with access to GPT-6 Luna.
3. Generate a random hash secret locally with
   `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`.
4. Add the following to `.env.local` using your own values.

```text
INTAKE_AI_ENABLED=true
OPENAI_API_KEY=your-dedicated-openai-key
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-legacy-service-role-key
INTAKE_IP_HASH_SECRET=your-generated-random-secret
```

Keep these values private. Never commit `.env.local` or use
`NEXT_PUBLIC_` for secrets. Restart the development server after editing
the file. Add the same variables in Vercel Project Settings for the
environments that should enable AI, then redeploy. Production intake
requires Vercel's trusted client IP header.

To deploy, import the GitHub repository into Vercel as a Next.js project.
Apply the SQL migration and configure environment variables before enabling
AI. With AI disabled or unavailable, manual entry still works.

## Decisions

- Next.js keeps pages and API routes in one deployment, at the cost of
  sharing the framework's runtime conventions.
- TypeScript and Zod catch invalid workload and AI data at boundaries.
  Schema maintenance adds a small amount of duplication.
- Deterministic calculations make estimates reproducible and testable.
  Model quality remains a heuristic that needs evaluation.
- Supabase counters coordinate limits across server instances. The API
  fails closed when those checks are unavailable.
- Browser-local storage preserves drafts without an account. Drafts
  remain on that browser and do not sync between devices.

## Project documentation

See `ARCHITECTURE.md`, `MODEL_TIERS.md`, `PRICING_SOURCES.md`,
`PROMPTS.md` and `TESTS.md` for implementation details and assumptions.
See `GTM.md`, `UNIT_ECONOMICS.md` and `METRICS.md` for the launch plan.

## Screenshots and walkthrough

The screenshots show the deployed app on 2026-12-19. The walkthrough
uses these screens to introduce the landing page, editor and estimate.

[Watch the 15-second walkthrough](docs/media/costellume-walkthrough.mp4)

![Costellume landing page](docs/media/landing.jpg)

![Workload editor](docs/media/workload-editor.jpg)

![Cost estimate and savings breakdown](docs/media/cost-estimate.jpg)

## Save, share and email reports

The report form appears after calculating an estimate. Saving creates a
public, unguessable link and sends it to the supplied email. The public page
shows workload volumes and estimates. Contact details are stored separately
and remain private. Publishing requires explicit consent.

1. Run `supabase/migrations/202612180001_intake_guard.sql` if you have not
   already run it, then run
   `supabase/migrations/202612180002_reports_and_leads.sql` in the Supabase SQL Editor.
2. Create a Resend API key with sending permission. Configure a verified
   sender domain for sending to other people.
3. Generate a secret locally with
   `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`.
4. Add these values to `.env.local` for local development.

```text
APP_URL=http://localhost:3000
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-legacy-service-role-key
REPORT_HASH_SECRET=your-generated-random-secret
RESEND_API_KEY=your-resend-api-key
RESEND_FROM_EMAIL=Costellume <reports@your-verified-domain>
```

Restart the development server. In Vercel, add the same server-side variables
and set `APP_URL` to the public HTTPS production origin, then redeploy.
Keep all keys in server-side environment variables. Never commit or share
`.env.local`. For local testing, Resend's onboarding sender has restrictions
on recipients. Check the Resend dashboard for delivery status.

The form records optional call requests for savings above $1,000/month and
price-alert interest below $50/month. These preferences are stored for
follow-up. Automated price alerts and scheduling are not implemented.
If email acceptance cannot be confirmed, the page still provides the saved
link. A background retry queue is a future improvement.

The report endpoint limits submissions to 5 per minute and 20 per UTC day
per hashed IP, 3 per hashed email per UTC day, and 100 globally per UTC day.
It requires a trusted Vercel client IP in production. If storage or limits
cannot be checked, saving fails closed. Estimates remain available locally.

### Model catalogue

The optimizer groups the dated pricing catalogue by provider. Search by
model, provider or tier. Open **Browse other model types** for published
audio, image, quote-only and other listings whose costs require different
units or account-specific prices. These listings cannot be used in the
token estimate. Prices and availability should be reviewed regularly.

Choose **Enter a model not listed…** in the model picker to estimate any
provider's text-token model. Enter the provider, model ID and your standard
USD input/output prices per million tokens. Use zero for a genuinely
input-only output rate. These user-supplied values are included in shared
reports. Custom models have no verified cache, batch or quality profile, so
only their standard rates are used for the baseline. Catalogue alternatives
remain estimates that need quality testing. Non-token billing is unsupported.

The landing preview includes an animated cost-flow diagram. Calculated and
shared reports use Step Explorer to show the cost before and after each of
the five savings steps. Both respect reduced-motion preferences.

Before submitting, use [the release checklist](docs/RELEASE_CHECKLIST.md) to
verify the deployed revision, CI, mobile Lighthouse scores and build log.
