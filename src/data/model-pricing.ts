import type { Provider } from "@/lib/validation/workload";
import { additionalModels } from "./additional-models";
import { expandedModels } from "./expanded-models";

type TokenRates = {
  input: number;
  output: number;
  cacheRead?: number;
  cacheWrite30m?: number;
  cacheWrite12h?: number;
  cacheWrite5m?: number;
  cacheWrite1h?: number;
};

export type ModelPricing = {
  provider: Provider;
  id: string;
  label: string;
  size: "flagship" | "mid" | "small";
  longContextAbove?: number;

  standard: {
    short: TokenRates;
    long?: TokenRates;
  };

  batch?: {
    short: TokenRates;
    long?: TokenRates;
  };

  offPeak?: {
    short: TokenRates;
  };

  batchWindowHours?: {
    min: number;
    max: number;
  };

  cacheStoragePerMillionTokenHour?: number;
  implicitCacheOnly?: boolean;
  pricingReviewBy?: string;
  availability?: "preview" | "restricted" | "deprecated";
  specialty?: boolean;
  inputOnly?: "embedding" | "decision" | "moderation";
  contextWindowTokens?: number;

  sourceUrl: string;
  checkedOn: string;
};

function rates(
  input: number,
  output: number,
  cacheRead: number,
  cacheWrite30m: number,
  cacheWrite12h: number,
): TokenRates {
  return {
    input,
    output,
    cacheRead,
    cacheWrite30m,
    cacheWrite12h,
  };
}

function claudeRates(
  input: number,
  output: number,
  cacheRead: number,
): TokenRates {
  return {
    input,
    output,
    cacheRead,
    cacheWrite5m: input * 1.25,
    cacheWrite1h: input * 2,
  };
}

function geminiRates(
  input: number,
  output: number,
  cacheRead: number,
): TokenRates {
  return {
    input,
    output,
    cacheRead,
  };
}

const openaiSourceUrl =
  "https://developers.openai.com/api/docs/pricing";

const claudeSourceUrl =
  "https://platform.claude.com/docs/en/about-claude/pricing";

const geminiSourceUrl =
  "https://ai.google.dev/gemini-api/docs/pricing";

const checkedOn = "2026-12-17";

export const modelPricing: ModelPricing[] = [
  // OpenAI
  {
    provider: "openai",
    id: "gpt-6.3-astra",
    label: "GPT-6.3 Astra",
    size: "flagship",
    longContextAbove: 272_000,
    standard: {
      short: rates(8, 40, 0.4, 10, 20),
      long: rates(16, 60, 0.8, 20, 40),
    },
    batch: {
      short: rates(4, 20, 0.2, 5, 10),
      long: rates(8, 30, 0.4, 10, 20),
    },
    sourceUrl: openaiSourceUrl,
    checkedOn,
  },
  {
    provider: "openai",
    id: "gpt-6.2-sol",
    label: "GPT-6.2 Sol",
    size: "mid",
    longContextAbove: 272_000,
    standard: {
      short: rates(2, 10, 0.1, 2.5, 5),
      long: rates(4, 15, 0.2, 5, 10),
    },
    batch: {
      short: rates(1, 5, 0.05, 1.25, 2.5),
      long: rates(2, 7.5, 0.1, 2.5, 5),
    },
    sourceUrl: openaiSourceUrl,
    checkedOn,
  },
  {
    provider: "openai",
    id: "gpt-6.1-terra",
    label: "GPT-6.1 Terra",
    size: "mid",
    longContextAbove: 272_000,
    standard: {
      short: rates(1, 5, 0.05, 1.25, 2.5),
      long: rates(2, 7.5, 0.1, 2.5, 5),
    },
    batch: {
      short: rates(0.5, 2.5, 0.025, 0.625, 1.25),
      long: rates(1, 3.75, 0.05, 1.25, 2.5),
    },
    sourceUrl: openaiSourceUrl,
    checkedOn: "2026-12-21",
  },
  {
    provider: "openai",
    id: "gpt-6-luna",
    label: "GPT-6 Luna",
    size: "small",
    longContextAbove: 272_000,
    standard: {
      short: rates(0.1, 0.5, 0.01, 0.125, 0.25),
      long: rates(0.2, 0.75, 0.02, 0.25, 0.5),
    },
    batch: {
      short: rates(0.05, 0.25, 0.005, 0.0625, 0.125),
      long: rates(0.1, 0.375, 0.01, 0.125, 0.25),
    },
    sourceUrl: openaiSourceUrl,
    checkedOn,
  },

  // Anthropic
  {
    provider: "anthropic",
    id: "claude-fable-5-2",
    label: "Claude Fable 5.2",
    size: "flagship",
    standard: {
      short: claudeRates(8, 40, 0.2),
    },
    batch: {
      short: claudeRates(4, 20, 0.1),
    },
    sourceUrl: claudeSourceUrl,
    checkedOn,
  },
  {
    provider: "anthropic",
    id: "claude-opus-5-5",
    label: "Claude Opus 5.5",
    size: "flagship",
    standard: {
      short: claudeRates(4, 20, 0.2),
    },
    batch: {
      short: claudeRates(2, 10, 0.1),
    },
    sourceUrl: claudeSourceUrl,
    checkedOn,
  },
  {
    provider: "anthropic",
    id: "claude-sonnet-5-5",
    label: "Claude Sonnet 5.5",
    size: "mid",
    standard: {
      short: claudeRates(2, 10, 0.1),
    },
    batch: {
      short: claudeRates(1, 5, 0.05),
    },
    sourceUrl: claudeSourceUrl,
    checkedOn,
  },
  {
    provider: "anthropic",
    id: "claude-haiku-5-5",
    label: "Claude Haiku 5.5",
    size: "small",
    longContextAbove: 100_000,
    standard: {
      short: claudeRates(0.1, 0.5, 0.01),
      long: claudeRates(0.5, 2.5, 0.05),
    },
    batch: {
      short: claudeRates(0.05, 0.25, 0.005),
      long: claudeRates(0.25, 1.25, 0.025),
    },
    sourceUrl: claudeSourceUrl,
    checkedOn,
  },

  // Google Gemini
  {
    provider: "google",
    id: "gemini-4-carbon",
    label: "Gemini 4 Carbon",
    size: "flagship",
    implicitCacheOnly: true,
    pricingReviewBy: "2027-01-11",
    standard: {
      short: geminiRates(4, 20, 0.2),
    },
    batch: {
      short: geminiRates(2, 10, 0.1),
    },
    sourceUrl: geminiSourceUrl,
    checkedOn,
  },
  {
    provider: "google",
    id: "gemini-4-neon",
    label: "Gemini 4 Neon",
    size: "flagship",
    implicitCacheOnly: true,
    standard: { short: geminiRates(3, 15, 0.15) },
    batch: { short: geminiRates(1.5, 7.5, 0.075) },
    sourceUrl: geminiSourceUrl,
    checkedOn: "2026-12-21",
  },
  {
    provider: "google",
    id: "gemini-4-hydrogen",
    label: "Gemini 4 Hydrogen",
    size: "mid",
    implicitCacheOnly: true,
    standard: { short: geminiRates(1.5, 7.5, 0.075) },
    batch: { short: geminiRates(0.75, 3.75, 0.0375) },
    sourceUrl: geminiSourceUrl,
    checkedOn: "2026-12-21",
  },
  {
    provider: "google",
    id: "gemini-3.8-flash",
    label: "Gemini 3.8 Flash",
    size: "mid",
    cacheStoragePerMillionTokenHour: 0.5,
    pricingReviewBy: "2026-12-31",
    standard: {
      short: geminiRates(0.75, 3.75, 0.075),
    },
    batch: {
      short: geminiRates(0.375, 1.875, 0.0375),
    },
    sourceUrl: geminiSourceUrl,
    checkedOn,
  },
  {
    provider: "google",
    id: "gemini-3.5-flash-lite",
    label: "Gemini 3.5 Flash-Lite",
    size: "small",
    cacheStoragePerMillionTokenHour: 1,
    standard: {
      short: geminiRates(0.3, 2.5, 0.03),
    },
    batch: {
      short: geminiRates(0.15, 1.25, 0.015),
    },
    sourceUrl: geminiSourceUrl,
    checkedOn,
  },

  // Mistral, DeepSeek and Groq
  ...additionalModels,
  ...expandedModels,
];