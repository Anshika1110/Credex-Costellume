import type { ModelPricing } from "./model-pricing";

type Rates = ModelPricing["standard"]["short"];

function rate(
  input: number,
  output: number,
  cacheRead?: number,
): Rates {
  return {
    input,
    output,
    ...(cacheRead === undefined ? {} : { cacheRead }),
  };
}

const checkedOn = "2026-12-18";

const mistralSource = "https://docs.mistral.ai/inference/pricing";
const deepseekSource = "https://api-docs.deepseek.com/quick_start/pricing/";
const groqSource = "https://console.groq.com/docs/models";

export const additionalModels: ModelPricing[] = [
  {
    provider: "mistral",
    id: "mistral-large-4-0",
    label: "Mistral Large 4",
    size: "flagship",
    standard: { short: rate(0.7, 2.1, 0.07) },
    batch: { short: rate(0.35, 1.05) },
    sourceUrl: mistralSource,
    checkedOn,
  },
  {
    provider: "mistral",
    id: "mistral-small-2603",
    label: "Mistral Small 4",
    size: "mid",
    standard: { short: rate(0.15, 0.6, 0.015) },
    batch: { short: rate(0.075, 0.3) },
    sourceUrl: mistralSource,
    checkedOn,
  },
  {
    provider: "mistral",
    id: "ministral-3b-2512",
    label: "Ministral 3 3B",
    size: "small",
    standard: { short: rate(0.1, 0.1, 0.01) },
    batch: { short: rate(0.05, 0.05) },
    sourceUrl: mistralSource,
    checkedOn,
  },
  {
    provider: "deepseek",
    id: "deepseek-v4-pro",
    label: "DeepSeek V4 Pro",
    size: "flagship",
    standard: { short: rate(1.32, 3.96, 0.044) },
    offPeak: { short: rate(0.66, 1.98, 0.022) },
    sourceUrl: deepseekSource,
    checkedOn,
  },
  {
    provider: "deepseek",
    id: "deepseek-flash",
    label: "DeepSeek V4.1 Flash",
    size: "small",
    standard: { short: rate(0.3, 1.2, 0.006) },
    offPeak: { short: rate(0.15, 0.6, 0.003) },
    sourceUrl: deepseekSource,
    checkedOn,
  },
  {
    provider: "groq",
    id: "openai/gpt-oss-120b",
    label: "GPT OSS 120B on Groq",
    size: "flagship",
    standard: { short: rate(0.33, 0.71, 0.165) },
    batch: { short: rate(0.165, 0.355) },
    batchWindowHours: { min: 24, max: 168 },
    sourceUrl: groqSource,
    checkedOn,
  },
  {
    provider: "groq",
    id: "qwen/qwen3.8-27b",
    label: "Qwen 3.8 27B on Groq",
    availability: "preview",
    size: "mid",
    standard: { short: rate(0.8, 4) },
    sourceUrl: groqSource,
    checkedOn: "2026-12-20",
  },
  {
    provider: "groq",
    id: "openai/gpt-oss-20b",
    label: "GPT OSS 20B on Groq",
    size: "small",
    standard: { short: rate(0.17, 0.36, 0.085) },
    batch: { short: rate(0.085, 0.18) },
    batchWindowHours: { min: 24, max: 168 },
    sourceUrl: groqSource,
    checkedOn,
  },
];