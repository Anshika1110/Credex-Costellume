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
| Database | Supabase PostgreSQL (planned) |
| AI intake | Structured-output LLM API (planned) |
| Email | Resend (planned) |
| Testing | Vitest |
| CI | GitHub Actions |
| Hosting | Vercel |

## System Diagram

The following diagram describes the target architecture.

```mermaid
flowchart TD
    User[Visitor] --> Web[Next.js interface]
    Web --> Form[Workload editor]
    Web --> Intake[AI intake API]
    Intake --> Guard[Rate and budget checks]
    Guard --> LLM[LLM provider]
    LLM --> Review[Validate and review inputs]
    Review --> Form
    Form --> Engine[Deterministic cost engine]
    Engine --> Prices[Pricing catalogue]
    Engine --> Results[Results dashboard]
    Results --> Reports[Report API]
    Reports --> DB[(PostgreSQL)]
    Results --> Leads[Lead API]
    Leads --> DB
    Leads --> Email[Transactional email]
    DB --> Public[Public report page]
```

## Current Implementation

The landing page, monthly cost function, workload validation,
pricing catalogue, automated tests and CI configuration are in place.

The initial landing page is deployed at
https://credex-costellume.vercel.app/.

The workload editor, full optimization engine, AI intake, report
storage and email integration are planned.

## Data Flow

1. The visitor describes a workload or enters it manually.
2. For plain-English input, the server validates the request,
   checks rate limits and reserves the maximum possible AI cost.
3. The LLM extracts structured workload fields.
4. Zod validates the response. The visitor reviews inferred fields.
5. The cost engine calculates spending and eligible savings.
6. The results page explains the recommendations.
7. The server recalculates and stores a public report snapshot.
8. If the visitor supplies an email, the lead is stored privately
   and a transactional report link is sent.

## Architecture Decisions

Next.js keeps the interface and server routes in one project.
TypeScript and Zod provide typed, validated data across boundaries.

Pricing calculations remain deterministic so results can be tested
and reproduced. The LLM is reserved for interpreting plain English.

PostgreSQL is planned for reports, private leads and shared
rate-limit and spending counters.

## AI Cost and Latency

The planned intake endpoint will limit description length and
output tokens, enforce a timeout and avoid automatic retries.

Before each call, the server will atomically reserve its maximum
possible cost against a daily budget below $5. If the budget
cannot be checked or is exhausted, manual entry remains available.

## Scaling to 10,000 Reports per Day

We would keep cost calculations independent of external services,
cache the versioned pricing catalogue and index report identifiers.

Shared database counters would enforce limits across instances.
Email delivery would move to a background queue with bounded retries.
We would monitor latency, error rates, AI spending and database
connection usage before increasing capacity.