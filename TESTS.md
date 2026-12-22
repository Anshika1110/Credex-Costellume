# Automated Tests

Costellume uses Vitest for deterministic calculations, catalogue checks, workload validation and editor draft handling.

## Running checks

Run all tests with `npm test`. Run a single file with `npm test -- <path>`, for example `npm test -- src/lib/workload-editor/draft.test.ts`.

Run TypeScript with `npm run typecheck`, ESLint with `npm run lint` and the production build with `npm run build`.

## Test files

### `src/lib/cost-engine/monthly-cost.test.ts`

| Test | Coverage |
|---|---|
| Calculates monthly input and output costs | Applies per-million token rates and request volume |
| Returns zero for zero requests | Handles no traffic |
| Returns zero for free pricing | Handles zero rates |
| Rejects negative token counts | Prevents negative cost inputs |
| Rejects non-finite prices | Rejects invalid numeric rates |

### `src/lib/validation/workload.test.ts`

| Test | Coverage |
|---|---|
| Accepts a valid workload | Validates a complete workload |
| Rejects unsupported providers | Rejects unknown providers |
| Rejects fractional request counts | Requires whole requests |
| Rejects negative token counts | Prevents negative token values |
| Rejects percentages outside 0–100 | Bounds prefix and batch shares |
| Accepts multiple workloads and rejects an empty list | Requires at least one workload |

### `src/data/model-pricing.test.ts`

| Test | Coverage |
|---|---|
| Has unique model IDs | Prevents duplicate catalogue entries |
| Includes flagship, mid and small OpenAI models | Checks size coverage |
| Records finite, non-negative rates | Checks numeric rate values |
| Records the official pricing source and check date | Checks source URLs and date format |
| Matches the recorded Astra standard and batch rates | Checks the Astra snapshot |
| Records Claude Haiku's long-prompt pricing | Checks long-context and cache rates |
| Records Gemini Flash pricing and storage fees | Checks storage and review date fields |
| Records DeepSeek peak and off-peak prices | Checks off-peak rates |
| Records Groq's batch processing window | Checks batch availability window |

### `src/lib/workload-editor/draft.test.ts`

| Test | Coverage |
|---|---|
| Allocates an unused ID after restoring or removing workloads | Avoids duplicate workload IDs |
| Converts valid form values to typed workloads | Converts numeric form strings |
| Rejects blank numbers instead of treating them as zero | Requires numeric entries |
| Rejects invalid requests and percentages | Checks form constraints |
| Rejects a model belonging to a different provider | Checks provider/model pairing |
| Restores multiple drafts and rejects corrupted or duplicate data | Validates saved browser drafts |

## Further verification

The automated suite checks deterministic behavior with mocked external
services. Verify real provider credentials and delivery on the deployed app
when preparing a release.

## Deterministic optimizer

**Test file** `src/lib/cost-engine/optimizer.test.ts`

Run `npm test -- src/lib/cost-engine/optimizer.test.ts`.

| Test | Coverage |
|---|---|
| Applies each lever to the remaining cost without double counting | Verifies the sum of savings equals the total reduction |
| Does not route or downgrade a frontier workload to smaller tiers | Respects frontier requirements |
| Does not route a workload whose current model is below the required tier | Avoids recommending a further quality downgrade |
| Uses batch alone when the provider has no batch cache rate | Chooses the cheaper non-stacked option |
| Does not claim caching savings for a single request | Accounts for cache creation |
| Charges cache writes and storage before claiming savings | Rejects uneconomic caching |
| Skips batch windows longer than the allowed 24 hours | Checks batch eligibility |
| Uses long-context rates only above the threshold | Checks pricing boundaries |
| Does not recommend alternatives above the conservative context limit | Bounds recommendations |
| Aggregates lines and annual savings | Verifies report totals |
| Rejects unknown models and empty workloads | Validates engine input |

The suite also covers provider pricing, intake and saved reports.

## Plain-English intake

Run `npm test -- src/lib/intake`.

### `src/lib/intake/schema.test.ts`

| Test | Coverage |
|---|---|
| Validates structured output and retains inferred markers | Preserves review information |
| Leaves missing quantities blank and marks defaults as inferred | Avoids inventing usage |
| Uses the catalogue provider for a known model and flags conflicts | Checks provider mapping |
| Rejects invalid numbers, empty lists and excessive lines | Bounds AI output |
| Provides a strict structured-output object schema | Checks provider schema shape |
| Keeps the documented prompt and output schema in sync | Checks PROMPTS.md against the implementation |

### `src/lib/intake/server.test.ts`

| Test | Coverage |
|---|---|
| Validates model output and rejects refusals and malformed data | Handles invalid responses |
| Reserves budget before calling OpenAI and returns unreviewed drafts | Checks call order and request bounds |
| Keeps manual entry available when configuration is absent | Fails closed |
| Does not call OpenAI when the shared guard denies or fails | Enforces the guard |
| Rejects invalid, oversized and cross-origin input before calling providers | Validates requests |
| Falls back after invalid or failed model output without retrying | Handles failures |
| Fails closed for untrusted production IPs and stale budget days | Checks deployment boundaries |


## Saved reports and contact capture

**Test file** `src/lib/reports/reports.test.ts`

Run `npm test -- src/lib/reports/reports.test.ts`.

| Test | Coverage |
|---|---|
| Contains validated workloads and server-calculated estimates only | Checks public snapshot shape |
| Rejects private fields, unknown models and oversized quantities | Checks public data boundaries |
| Requires consent and an email, and accepts only safe slugs | Validates lead input |
| Stores a recomputed snapshot before sending a link and hashes rate-limit identifiers | Checks storage order and IP privacy |
| Does not send when the shared rate limit denies the request | Enforces abuse limits |
| Returns the saved link when email delivery is unconfirmed | Handles email failures |
| Fails closed for missing configuration, cross-origin requests and invalid input | Protects the report endpoint |
| Names failed configuration checks without exposing values | Keeps secrets private |
| Rejects oversized bodies and unknown models before storage | Bounds submitted data |
| Rejects follow-up interests that do not match the calculated savings | Validates follow-up eligibility |
| Reads only the snapshot and validates stored data | Protects public retrieval |
| Distinguishes missing, invalid and unavailable reports | Handles retrieval failures |
| Requires a trusted origin for production report links | Protects emailed URLs |

The SQL migration was also exercised in a local PostgreSQL-compatible test
engine for rate limits and role permissions. A production build was checked
with mocked storage and email responses, including the public page and PNG
Open Graph image. Live Supabase and Resend delivery require account setup.

Configuration errors identify failed checks without revealing secret values.

## Additional provider pricing

**Test file** `src/data/additional-models.test.ts`

Run `npm test -- src/data/additional-models.test.ts`.

| Test | Coverage |
|---|---|
| Includes all six providers and the priced Mistral tiers | Checks catalogue coverage |
| Records Mistral standard and batch rates without assumed cache stacking | Checks published rates |
| Keeps DeepSeek peak and off-peak prices separate | Checks price schedules |
| Does not stack Groq batch and cache discounts | Checks batch rates and processing windows |
| Records the Groq preview mid-tier without unsupported discounts | Checks preview pricing and availability assumptions |


## Estimate API and request boundaries

Run `npm test -- src/lib/estimate src/lib/http`.

### `src/lib/estimate/server.test.ts`

| Test | Coverage |
|---|---|
| Returns the same deterministic report as the cost engine | Verifies the API response |
| Rejects cross-origin requests and non-JSON content | Checks request boundaries |
| Rejects malformed JSON and unknown fields | Checks strict validation |
| Rejects empty, excessive and out-of-range workloads | Enforces workload limits |
| Rejects an unknown model or mismatched provider | Verifies catalogue membership |
| Limits streamed request bodies even without a content-length header | Bounds input size |

### `src/lib/http/origin.test.ts`

| Test | Coverage |
|---|---|
| Accepts the actual loopback host when Next normalizes the URL | Checks local development |
| Rejects different hosts, schemes and malformed origins | Checks origin isolation |
| Accepts HTTPS termination on Vercel only | Checks trusted proxy handling |

## Production smoke check

Run `npm run build` followed by `npm run smoke`. The check starts the
production server on a temporary loopback port, verifies the landing page
and optimizer, submits a deterministic estimate, and checks invalid input
and cross-origin rejection. It shuts down the server afterward and makes
no paid API calls. GitHub Actions runs it after the production build.

### `src/lib/format/currency.test.ts`

| Test | Coverage |
|---|---|
| Rounds estimates to cents without changing the underlying value | Formats USD for display |
| Shows positive amounts below one cent without implying they are zero | Preserves the distinction from zero |

### `src/lib/preview/landing-examples.test.ts`

| Test | Coverage |
|---|---|
| Provides distinct, labelled workloads for the preview selector | Checks example identity and labels |
| Shows internally consistent costs from the deterministic engine | Checks monthly and annual totals |

### Model picker and workload entry

- Grouped model options cover all six providers and retain the current selection during searches.
- Added model pricing tests cover standard, batch and cache settings for the new entries.

### Expanded model catalogue

Tests cover unique IDs and provider coverage, pricing metadata, input-only
estimates, context limits, restricted models, and listings with other billing
types. Intake tests check that input-only models use zero output tokens.

## Additional release coverage

Run any file below with `npm test -- <file>`.

| File | Coverage |
|---|---|
| `src/data/expanded-models.test.ts` | Provider coverage, restricted and input-only entries, and non-token listings |
| `src/lib/cost-engine/custom-model.test.ts` | User-supplied rates, validation, estimate API and saved snapshots |
| `src/lib/cost-engine/specialty.test.ts` | Input-only models and current-model context limits |
| `src/lib/cost-engine/context-limits.test.ts` | Alternative and routed models must fit the request context, including the exact boundary |
| `src/lib/cost-engine/savings-steps.test.ts` | Step amounts, zero-cost estimates and final cost consistency |
| `src/lib/workload-editor/model-options.test.ts` | Provider filtering, search and keyboard navigation |
| `src/lib/theme/palette.test.ts` | Ocean Blue text contrast for the tested token pairs |
