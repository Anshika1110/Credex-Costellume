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
| Converts valid form values to typed workloads | Converts numeric form strings |
| Rejects blank numbers instead of treating them as zero | Requires numeric entries |
| Rejects invalid requests and percentages | Checks form constraints |
| Rejects a model belonging to a different provider | Checks provider/model pairing |
| Restores multiple drafts and rejects corrupted or duplicate data | Validates saved browser drafts |

## Remaining coverage

Add tests for optimization lever interactions and double counting, task quality filtering, LLM output validation and failure handling, AI budget enforcement, and public report privacy.

## Deterministic optimizer

**Test file** `src/lib/cost-engine/optimizer.test.ts`

Run `npm test -- src/lib/cost-engine/optimizer.test.ts`.

| Test | Coverage |
|---|---|
| Applies each lever to the remaining cost without double counting | Verifies the sum of savings equals the total reduction |
| Does not route or downgrade a frontier workload to smaller tiers | Respects frontier requirements |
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

**Test file** \`src/lib/reports/reports.test.ts\`

| Test | Coverage |
|---|---|
| Validates public snapshots and rejects private fields | Checks the public data boundary |
| Requires valid email and publishing consent | Checks the lead form contract |
| Recalculates before storage and sends the link afterward | Checks server-side estimates and delivery order |
| Denies requests when the shared limit is reached | Prevents excess email and storage |
| Returns the link if email acceptance is unconfirmed | Handles provider failures |
| Rejects invalid origins, oversized bodies and unknown models | Checks request validation |
| Reads only validated snapshots and handles missing reports | Checks public retrieval |
| Requires a trusted production origin | Protects emailed links |

The SQL migration was also exercised in a local PostgreSQL-compatible test
engine for rate limits and role permissions. A production build was checked
with mocked storage and email responses, including the public page and PNG
Open Graph image. Live Supabase and Resend delivery require account setup.

Configuration errors identify failed checks without revealing secret values.

## Additional provider pricing

**Test file** `src/data/additional-models.test.ts`

| Test | Coverage |
|---|---|
| Includes all six providers and the priced Mistral tiers | Checks catalogue coverage |
| Records Mistral standard and batch rates without assumed cache stacking | Checks published rates |
| Keeps DeepSeek peak and off-peak prices separate | Checks price schedules |
| Does not stack Groq batch and cache discounts | Checks batch rates and processing windows |
