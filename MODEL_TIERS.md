# Model Quality Tiers

Costellume uses provider positioning and model size as a starting point for
task-specific recommendations. These are qualitative heuristics. They do
not establish accuracy for a particular dataset. Evaluate representative
examples before switching models, especially for code, RAG and agents.

## Minimum tier by task

| Task | Must stay frontier | Good enough | Cheapest that works |
|---|---|---|---|
| Chat | Flagship | Mid | Small |
| Classification / extraction | Flagship | Small | Small |
| Summarisation | Flagship | Mid | Small |
| Code generation | Flagship | Mid | Mid |
| RAG / Q&A | Flagship | Mid | Mid |
| Agentic / multi-step | Flagship | Flagship | Mid |

A model at or above the minimum is eligible for that task. The tier
is a planning estimate based on provider documentation. It is not a
cross-provider benchmark ranking. Alternatives are limited to inputs of
128,000 tokens or fewer until per-model context limits are recorded.
The average input may hide individual requests with longer contexts.

## Model placements and evidence

| Model | Tier | Placement rationale and provider documentation |
|---|---|---|
| GPT-6.3 Astra | Flagship | Complex reasoning and coding, [OpenAI model selection](https://developers.openai.com/api/docs/guides/model-selection) |
| GPT-6.2 Sol | Mid | General-purpose coding and agent work, [OpenAI model catalogue](https://developers.openai.com/api/docs/models) |
| GPT-6.1 Terra | Mid | Balanced reasoning and coding, [OpenAI model guide](https://developers.openai.com/api/docs/models/gpt-6.1-terra) |
| GPT-6 Luna | Small | Focused high-volume tasks, [model guide](https://developers.openai.com/api/docs/models/gpt-6-luna) |
| Claude Fable 5.2 | Flagship | Demanding reasoning and long-horizon work, [Claude model overview](https://platform.claude.com/docs/en/models/overview) |
| Claude Opus 5.5 | Flagship | Long-running coding and knowledge work, [Claude model overview](https://platform.claude.com/docs/en/models/overview) |
| Claude Sonnet 5.5 | Mid | Balanced intelligence and speed, [Claude model overview](https://platform.claude.com/docs/en/models/overview) |
| Claude Haiku 5.5 | Small | Classification and extraction, [Claude model overview](https://platform.claude.com/docs/en/models/overview) |
| Gemini 4 Carbon | Flagship | Complex reasoning and agents, [Gemini pricing and model descriptions](https://ai.google.dev/gemini-api/docs/pricing) |
| Gemini 4 Neon | Flagship | Frontier reasoning for complex work, [Gemini pricing and model descriptions](https://ai.google.dev/gemini-api/docs/pricing) |
| Gemini 4 Hydrogen | Mid | Efficient everyday coding and agents, [Gemini pricing and model descriptions](https://ai.google.dev/gemini-api/docs/pricing) |
| Gemini 3.8 Flash | Mid | Fast complex workflows, [Gemini pricing and model descriptions](https://ai.google.dev/gemini-api/docs/pricing) |
| Gemini 3.5 Flash-Lite | Small | High-volume simple processing, [Gemini pricing and model descriptions](https://ai.google.dev/gemini-api/docs/pricing) |
| Mistral Large 4 | Flagship | Broad reasoning and agentic tasks, [Mistral model selection](https://docs.mistral.ai/inference/model-selection) |
| Mistral Small 4 | Mid | General instruction and reasoning, [Mistral Small 4](https://docs.mistral.ai/models/mistral-small-4-0-26-03) |
| Ministral 3 3B | Small | Compact language model, [Ministral 3 3B](https://docs.mistral.ai/models/ministral-3-3b-25-12) |
| DeepSeek V4 Pro | Flagship | Higher-capability reasoning option, [DeepSeek pricing](https://api-docs.deepseek.com/quick_start/pricing/) |
| DeepSeek V4.1 Flash | Small | Lower-cost general option, [DeepSeek pricing](https://api-docs.deepseek.com/quick_start/pricing/) |
| GPT OSS 120B on Groq | Flagship | Larger open-weight reasoning model, [Groq model guide](https://console.groq.com/docs/model/openai/gpt-oss-120b) |
| Qwen 3.8 27B on Groq | Mid | General-purpose reasoning and coding, [Groq preview model guide](https://console.groq.com/docs/model/qwen/qwen3.8-27b) |
| GPT OSS 20B on Groq | Small | Smaller open-weight model, [Groq model guide](https://console.groq.com/docs/model/openai/gpt-oss-20b) |

The Groq Qwen entry is a preview model and may be discontinued. Its mid-tier
placement is a planning judgment based on size and intended use, not a
measured ranking against GPT OSS. Its batch and cache discounts are not
assumed. DeepSeek lists two distinct models on its pricing page; legacy
Flash aliases resolve to the same model. Its mid-tier remains unavailable
until a distinct model with public pricing can be verified.

## Calculation assumptions

The baseline uses standard, uncached list prices and the submitted average
input and output tokens. DeepSeek uses peak rates. Pricing snapshots and
source links are recorded in PRICING_SOURCES.md and the catalogue.

The engine first chooses the cheapest eligible model at standard rates,
without increasing the current model's cost. It then considers routing
20% of easy chat, classification or summarisation traffic to a smaller
model when quality permits. This assumes that an application can identify
those easy requests. Frontier, code, RAG and agentic workloads are not routed.
Routing is skipped when the selected model falls below the requested
quality tier and no cheaper qualifying replacement is available.

Caching is estimated on the remaining traffic using up to 90% prefix
cache hits, with at least one request-equivalent for each cache write.
Explicit write rates are used where recorded. Gemini explicit storage
assumes one hour per write. Actual hit rates, minimum prefix sizes and
storage lifetimes can change the outcome. The estimate uses caching only
when the modelled cost is lower.

Batch pricing applies to the user-specified share of each traffic segment
when a suitable rate and a completion window within 24 hours exist.
Cache and batch rates are combined only where a batch cache rate is
recorded. The engine compares the eligible batch cost with the standard
cached or uncached alternative and keeps the cheaper estimate.

Finally, the hypothetical Meterline commitment discounts the remaining
eligible token cost by 20%. This assumes all remaining charges qualify.
Each lever reports the difference between consecutive stages. Estimates
are not invoices or guaranteed savings.

## Expanded catalogue

The tiers in the catalogue are editorial starting points for comparison.
They do not establish equivalent quality. Preview, restricted, deprecated
and specialised models are excluded from automatic alternatives. Input-only
embedding, decision and moderation APIs are estimated separately with zero
output tokens. Validate task quality and provider access before switching.
