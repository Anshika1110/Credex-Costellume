# Pricing Sources

All rates are USD per 1 million text tokens.

## OpenAI

Official source https://developers.openai.com/api/docs/pricing

Checked 2026-12-17.

| Model | Standard input | Standard output | Cache read |
|---|---:|---:|---:|
| gpt-6.3-astra | $8.00 | $40.00 | $0.40 |
| gpt-6.2-sol | $2.00 | $10.00 | $0.10 |
| gpt-6-luna | $0.10 | $0.50 | $0.01 |

Standard and batch rates, including cache writes and long-context
pricing, are recorded in `src/data/model-pricing.ts` using the same
official source.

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
| Gemini 3.8 Flash | $0.75 | $3.75 | $0.075 |
| Gemini 3.5 Flash-Lite | $0.30 | $2.50 | $0.03 |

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
