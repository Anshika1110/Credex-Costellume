# Automated Tests

TokenWise uses Vitest to verify its deterministic cost calculations.

## Running Tests

Run all tests

`npm test`

Run the monthly cost tests

`npm test -- src/lib/cost-engine/monthly-cost.test.ts`

Run TypeScript checks

`npm run typecheck`

Run ESLint

`npm run lint`

## Monthly Cost Calculation

**Test file**  
`src/lib/cost-engine/monthly-cost.test.ts`

| Test | Coverage | Status |
|---|---|---|
| Calculates monthly input and output costs | Verifies the calculation using requests, tokens and prices | Passed |
| Returns zero for zero requests | Verifies empty workload costs | Passed |
| Returns zero for free pricing | Verifies zero-priced models | Passed |
| Rejects negative token counts | Prevents invalid cost inputs | Passed |
| Rejects non-finite prices | Prevents invalid numeric values | Passed |

## Current Test Coverage

- 1 test file
- 5 automated tests
- 5 tests passing
- TypeScript checks passing
- ESLint passing

## Planned Tests

- Model quality tier filtering
- Model recommendation ranking
- Prompt caching savings
- Batch pricing savings
- Routing savings
- Committed capacity discounts
- Prevention of double-counted savings
- LLM output schema validation
- AI failure fallback
- Daily AI spending limits
- Public report privacy

## Workload Validation

**Test file** `src/lib/validation/workload.test.ts`

Run this test file with `npm test -- src/lib/validation/workload.test.ts`.

| Test | Expected behaviour |
|---|---|
| Accepts a valid workload | Valid input passes schema validation |
| Rejects unsupported providers | Unknown providers are rejected |
| Rejects fractional request counts | Monthly requests must be whole numbers |
| Rejects negative token counts | Negative input token counts are rejected |
| Rejects percentages outside 0–100 | Prefix and batch percentages stay within valid bounds |
| Accepts multiple workloads and rejects an empty list | At least one workload is required |

These tests protect the cost engine from invalid workload data.