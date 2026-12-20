# Costellume Architecture

## Overview

Costellume is an LLM Cost Optimizer designed for developers and
founders who want to understand and reduce their API spending.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js, React, Tailwind CSS |
| Language | TypeScript |
| Validation | Zod |
| Cost calculations | Deterministic TypeScript |
| Database | Supabase PostgreSQL |
| AI intake | OpenAI structured output |
| Email | Resend |
| Testing | Vitest |
| CI | GitHub Actions |
| Hosting | Vercel |

## System Diagram

The following diagram shows the implemented request paths.

```mermaid
flowchart TD
    User[Visitor] --> Web[Next.js interface]
    Web --> Form[Workload editor]
    Web --> Intake[AI intake API]
    Intake --> Guard[Rate and budget checks]
    Guard --> LLM[LLM provider]
    LLM --> Review[Validate and review inputs]
    Review --> Form
    Form --> Estimate[Estimate API]
    Estimate --> Engine[Deterministic cost engine]
    Engine --> Prices[Pricing catalogue]
    Engine --> Results[Results dashboard]
    Results --> Reports[Report API]
    Reports --> DB[(PostgreSQL)]
    Reports --> Email[Transactional email]
    Public[Public report page] --> DB
```

## Current Implementation

The landing page, monthly cost function, workload validation,
pricing catalogue, automated tests and CI configuration are in place.

The initial landing page is deployed at
https://credex-costellume.vercel.app/.

The workload editor supports multiple lines, schema validation, an
illustrative sample, draft restoration and browser-local persistence.
The estimate endpoint validates the submitted workloads and runs the
deterministic optimizer on the server. The browser validates the returned
report before displaying model, routing, cache, batch and commitment savings.
The endpoint does not require an LLM or external service. Plain-English intake is available when its
server-side configuration and budget guard are enabled. The report API
stores snapshots and private contacts in Supabase and requests email
delivery through Resend.

## Data Flow

1. The visitor describes a workload or enters it manually.
2. For plain-English input, the server validates the request,
   checks rate limits and reserves the maximum possible AI cost.
3. The LLM extracts structured workload fields.
4. Zod validates the response. The visitor reviews inferred fields.
5. The browser submits reviewed workloads to `/api/estimate`. The server
   validates the bounded JSON request and runs the cost engine.
6. The browser validates the response and displays the recommendations.
   Editing inputs cancels an in-flight estimate and clears stale results.
7. The server recalculates and stores a public report snapshot.
8. If the visitor supplies an email, the lead is stored privately
   and a transactional report link is sent.

## Architecture Decisions

Next.js keeps the interface and server routes in one project.
TypeScript and Zod provide typed, validated data across boundaries.

Pricing calculations remain deterministic so results can be tested
and reproduced. The LLM is reserved for interpreting plain English.

PostgreSQL stores reports, private leads and shared rate-limit and
spending counters.

## AI Cost and Latency

The intake endpoint accepts up to 4,000 characters and at most 24,000 bytes
in the provider payload. It sends one text-only request to GPT-6 Luna,
limits output to 2,048 tokens, times out after 12 seconds and never retries.
The app validates the JSON and requires the visitor to review the form.

A Supabase function atomically reserves $0.02 before each provider call.
The daily reservation cap is $4.90 UTC, with an additional reservation
for the next day in the last minute before midnight. Reservations are
not refunded after failures. Each IP is limited to 5 requests per minute
and 30 per day. A keyed hash is stored in place of the IP.

The fixed reservation is conservative for the documented standard text
prices and payload bounds. Recheck the model's prices before enabling AI
or changing the model. Use a dedicated OpenAI project key for this app.
If the database, trusted IP or configuration is unavailable, the endpoint
fails closed and the manual form remains usable. Vercel supplies the
trusted client IP in production. Other hosting requires its own trusted
IP integration.

The SQL migration is in `supabase/migrations/202612180001_intake_guard.sql`.
Keep service credentials server-side. Retain only the counter days needed
for operations and periodically remove old counter rows.

## Scaling to 10,000 Reports per Day

We would keep cost calculations independent of external services,
cache the versioned pricing catalogue and index report identifiers.

Shared database counters would enforce limits across instances.
Email delivery would move to a background queue with bounded retries.
We would monitor latency, error rates, AI spending and database
connection usage before increasing capacity.

## Saved reports and contacts

The browser sends validated workload fields and explicit publishing consent
to the report endpoint. The server recalculates estimates from the catalogue.
A Supabase function atomically checks shared rate limits and inserts the
snapshot and private contact record. The server then requests a transactional
email from Resend. A failed or uncertain email leaves the saved link available.

Public report and Open Graph routes read only the snapshot through the server.
The report identifier contains 192 random bits. Email, company and role are
stored separately in a table with row-level security and no anonymous access.
Public pages are marked noindex. Service-role credentials remain on the server.

Report creation is limited to 5 per minute and 20 per UTC day per hashed IP,
3 per hashed email per UTC day and 100 globally per UTC day. The body is
limited to 48,000 bytes. We use HMAC hashes for the rate-limit identifiers.
The trusted production IP header is available on Vercel. Missing configuration
or a failed database check prevents report creation and email sending.

The form records requests for a call or price alerts as appropriate to the
estimated savings. Follow-up scheduling and recurring alerts remain manual.
At higher volume, move email delivery into a durable queue with retry and
monitoring, and add retention and deletion jobs for contacts and counters.
