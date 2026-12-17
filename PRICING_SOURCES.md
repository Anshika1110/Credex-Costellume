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