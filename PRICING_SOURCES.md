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