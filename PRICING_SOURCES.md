# Pricing Sources

All rates are USD per 1 million text tokens.

## OpenAI

Official source https://developers.openai.com/api/docs/pricing

Checked 2026-12-17.

| Model | Standard input | Standard output | Cache read |
|---|---:|---:|---:|
| gpt-6.3-astra | $8.00 | $40.00 | $0.40 |
| gpt-6.2-sol | $2.00 | $10.00 | $0.10 |
| gpt-6.1-terra | $1.00 | $5.00 | $0.05 |
| gpt-6-luna | $0.10 | $0.50 | $0.01 |

Standard and batch rates, including cache writes and long-context
pricing, are recorded in `src/data/model-pricing.ts` using the same
official source.

GPT-6.1 Terra rates were checked 2026-12-21.

The catalogue uses global API pricing. Regional processing and
other service tiers can incur different charges.
## Anthropic

Official source https://platform.claude.com/docs/en/about-claude/pricing

Checked 2026-12-17. Global Claude API prices in USD per 1M tokens.

| Model | Input | Output | Cache read | 5m write | 1h write |
|---|---:|---:|---:|---:|---:|
| Fable 5.2 | $8 | $40 | $0.20 | $10 | $16 |
| Opus 5.5 | $4 | $20 | $0.20 | $5 | $8 |
| Sonnet 5.5 | $2 | $10 | $0.10 | $2.50 | $4 |
| Haiku 5.5, up to 100k input | $0.10 | $0.50 | $0.01 | $0.125 | $0.20 |
| Haiku 5.5, over 100k input | $0.50 | $2.50 | $0.05 | $0.625 | $1 |

Batch processing reduces these token rates by 50%.

## Google Gemini

Official source https://ai.google.dev/gemini-api/docs/pricing

Checked 2026-12-17. Paid API rates in USD per 1M tokens.

| Model | Input | Output | Cached input |
|---|---:|---:|---:|
| Gemini 4 Carbon | $4 | $20 | $0.20 |
| Gemini 4 Neon | $3 | $15 | $0.15 |
| Gemini 4 Hydrogen | $1.50 | $7.50 | $0.075 |
| Gemini 3.8 Flash | $0.75 | $3.75 | $0.075 |
| Gemini 3.5 Flash-Lite | $0.30 | $2.50 | $0.03 |

Gemini 4 Neon and Hydrogen rates were checked 2026-12-21. Both use
implicit caching only. Batch rates are $1.50/$7.50 and $0.75/$3.75
input/output respectively.

Flash storage costs $0.50 and Flash-Lite storage costs $1
per million token-hours. Carbon supports implicit caching only.

Flash promotional rates expire after December 31, 2026.
Batch rates are recorded in the pricing catalogue.
## Mistral

Official sources https://docs.mistral.ai/inference/pricing and
https://docs.mistral.ai/inference/batch-processing

Checked 2026-12-18. Global standard prices in USD per 1M tokens.

| Model ID | Input | Output | Cached input | Batch input / output |
|---|---:|---:|---:|---:|
| mistral-large-4-0 | $0.70 | $2.10 | $0.07 | $0.35 / $1.05 |
| mistral-small-2603 | $0.15 | $0.60 | — | $0.075 / $0.30 |
| ministral-3b-2512 | $0.10 | $0.10 | — | $0.05 / $0.05 |

Batch uses the published 50% discount. No batch cache discount is
assumed. Regional inference can cost more.

## DeepSeek

Official source https://api-docs.deepseek.com/quick_start/pricing/

Checked 2026-12-18. Prices in USD per 1M tokens.

| Model ID | Peak input | Peak output | Peak cache hit | Off-peak input / output / cache hit |
|---|---:|---:|---:|---:|
| deepseek-v4-pro | $1.32 | $3.96 | $0.044 | $0.66 / $1.98 / $0.022 |
| deepseek-flash | $0.30 | $1.20 | $0.006 | $0.15 / $0.60 / $0.003 |

The estimator uses peak rates because the form does not collect a
schedule. The catalogue records off-peak rates for reference. No batch
rate is assumed. Legacy Flash aliases resolve to the same model and are
not counted as separate tiers.

## Groq

Official sources https://console.groq.com/docs/models,
https://console.groq.com/docs/prompt-caching and
https://console.groq.com/docs/batch

Checked 2026-12-18. Prices in USD per 1M tokens.

| Model ID | Input | Output | Cached input | Batch input / output |
|---|---:|---:|---:|---:|
| openai/gpt-oss-120b | $0.33 | $0.71 | $0.165 | $0.165 / $0.355 |
| openai/gpt-oss-20b | $0.17 | $0.36 | $0.085 | $0.085 / $0.18 |

Cached inputs receive a 50% discount on standard requests. Batch
already receives a 50% discount and does not stack with caching.
Groq offers batch windows from 24 hours to 7 days, so a 24-hour
window is the shortest available. Completion is not guaranteed.

Checked 2026-12-20. Groq also lists `qwen/qwen3.8-27b` in preview
at $0.80 input and $4.00 output per 1M tokens. See the
[Groq model page](https://console.groq.com/docs/model/qwen/qwen3.8-27b).
No cache or batch discount is assumed for this model.
## Expanded catalogue snapshot

Reviewed 2026-12-21. The catalogue contains 75 priced entries across six providers. Counts by provider are openai 19, anthropic 17, google 16, mistral 15, deepseek 2, groq 6. Other model types and quote-only listings are available in the model directory with links to provider documentation.

Prices below are USD per million text tokens at standard short-context rates. Long-context, batch and cache rates are recorded in the source catalogue. Input-only models require zero output tokens. Preview, restricted, deprecated and specialised entries are excluded from automatic alternatives. Availability depends on the provider and account. Model IDs are representative versions; aliases and retired models are not exhaustively enumerated. This is a dated snapshot and requires review when providers change pricing.

| Provider | Model ID | Input | Output | Long-context threshold | Status or type |
|---|---|---:|---:|---:|---|
| openai | `gpt-6.3-astra` | 8 | 40 | 272000 | — |
| openai | `gpt-6.2-sol` | 2 | 10 | 272000 | — |
| openai | `gpt-6.1-terra` | 1 | 5 | 272000 | — |
| openai | `gpt-6-luna` | 0.1 | 0.5 | 272000 | — |
| anthropic | `claude-fable-5-2` | 8 | 40 | — | — |
| anthropic | `claude-opus-5-5` | 4 | 20 | — | — |
| anthropic | `claude-sonnet-5-5` | 2 | 10 | — | — |
| anthropic | `claude-haiku-5-5` | 0.1 | 0.5 | 100000 | — |
| google | `gemini-4-carbon` | 4 | 20 | — | — |
| google | `gemini-4-neon` | 3 | 15 | — | — |
| google | `gemini-4-hydrogen` | 1.5 | 7.5 | — | — |
| google | `gemini-3.8-flash` | 0.75 | 3.75 | — | — |
| google | `gemini-3.5-flash-lite` | 0.3 | 2.5 | — | — |
| mistral | `mistral-large-4-0` | 0.7 | 2.1 | — | — |
| mistral | `mistral-small-2603` | 0.15 | 0.6 | — | — |
| mistral | `ministral-3b-2512` | 0.1 | 0.1 | — | — |
| deepseek | `deepseek-v4-pro` | 1.32 | 3.96 | — | — |
| deepseek | `deepseek-flash` | 0.3 | 1.2 | — | — |
| groq | `openai/gpt-oss-120b` | 0.33 | 0.71 | — | — |
| groq | `qwen/qwen3.8-27b` | 0.8 | 4 | — | preview |
| groq | `openai/gpt-oss-20b` | 0.17 | 0.36 | — | — |
| openai | `gpt-6.2-astra` | 8 | 40 | 272000 | — |
| openai | `gpt-6.2-astra-law` | 8 | 40 | 272000 | restricted |
| openai | `gpt-6.3-astra-healthcare` | 8 | 40 | 272000 | restricted |
| openai | `gpt-6.2-astra-healthcare` | 8 | 40 | 272000 | restricted |
| openai | `gpt-6-cyber` | 20 | 100 | 272000 | restricted |
| openai | `gpt-6-rosalind` | 10 | 50 | 272000 | restricted |
| openai | `gpt-5.6-cyber` | 12.5 | 75 | 272000 | restricted |
| openai | `chat-latest` | 5 | 30 | — | — |
| openai | `gpt-4o` | 2.5 | 10 | — | deprecated |
| openai | `gpt-4o-mini` | 0.15 | 0.6 | — | deprecated |
| openai | `gpt-4.1` | 2 | 8 | — | deprecated |
| openai | `gpt-4.1-mini` | 0.4 | 1.6 | — | deprecated |
| anthropic | `claude-mythos-5-2` | 8 | 40 | — | restricted |
| anthropic | `claude-fable-5-1` | 10 | 50 | — | — |
| anthropic | `claude-mythos-5-1` | 10 | 50 | — | restricted |
| anthropic | `claude-fable-5` | 10 | 50 | — | — |
| anthropic | `claude-mythos-5` | 10 | 50 | — | restricted |
| anthropic | `claude-opus-5` | 5 | 25 | — | — |
| anthropic | `claude-opus-4-8` | 5 | 25 | — | — |
| anthropic | `claude-opus-4-7` | 5 | 25 | — | — |
| anthropic | `claude-opus-4-6` | 5 | 25 | — | — |
| anthropic | `claude-opus-4-5-20251101` | 5 | 25 | — | deprecated |
| anthropic | `claude-sonnet-5` | 2 | 10 | — | — |
| anthropic | `claude-sonnet-4-6` | 3 | 15 | — | — |
| anthropic | `claude-haiku-4-5-20251001` | 1 | 5 | — | — |
| google | `gemini-helium` | 1.5 | 7.5 | — | — |
| google | `gemini-3.6-flash` | 0.75 | 3.75 | — | — |
| google | `gemini-3.1-flash-lite` | 0.25 | 1.5 | — | — |
| google | `gemini-3.1-pro-preview` | 2 | 12 | 200000 | preview |
| google | `gemini-3.1-pro-preview-customtools` | 2 | 12 | 200000 | preview |
| google | `gemini-3-flash-preview` | 0.5 | 3 | — | preview |
| google | `gemini-2.5-flash-lite` | 0.1 | 0.4 | — | — |
| mistral | `mistral-5-nano` | 0.105 | 0.3 | — | preview |
| mistral | `mistral-5-flash` | 0.21 | 0.6 | — | preview |
| mistral | `zai-glm-5-4` | 1.4 | 4.4 | — | — |
| mistral | `zai-glm-5-3-flash` | 0.15 | 0.5 | — | — |
| mistral | `deepseek-v4-1-flash-1017` | 0.3 | 1.2 | — | — |
| mistral | `zai-glm-5-3` | 1.4 | 4.4 | — | — |
| mistral | `ministral-14b-2512` | 0.2 | 0.2 | — | — |
| mistral | `ministral-8b-2512` | 0.15 | 0.15 | — | — |
| mistral | `codestral-2508` | 0.3 | 0.9 | — | deprecated |
| openai | `text-embedding-3-small` | 0.02 | 0 | — | embedding |
| openai | `text-embedding-3-large` | 0.13 | 0 | — | embedding |
| openai | `text-embedding-ada-002` | 0.1 | 0 | — | embedding |
| google | `gemini-embedding-2` | 0.2 | 0 | — | embedding |
| google | `gemini-embedding-001` | 0.15 | 0 | — | embedding |
| mistral | `codestral-embed` | 0.15 | 0 | — | embedding |
| mistral | `mistral-embed` | 0.1 | 0 | — | embedding |
| google | `gemini-decision-2` | 0.1 | 0 | — | decision |
| google | `gemini-decision-1` | 0.1 | 0 | — | decision |
| mistral | `mistral-moderation-2603` | 0 | 0 | — | moderation |
| groq | `meta-llama/llama-prompt-guard-2-22m` | 0.03 | 0.03 | — | preview |
| groq | `meta-llama/llama-prompt-guard-2-86m` | 0.04 | 0.04 | — | preview |
| groq | `openai/gpt-oss-safeguard-20b` | 0.17 | 0.36 | — | preview |
