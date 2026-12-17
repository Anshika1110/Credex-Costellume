import type { Provider } from "@/lib/validation/workload";

type TokenRates = {
  input: number;
  output: number;
  cacheRead: number;
  cacheWrite30m: number;
  cacheWrite12h: number;
};

export type ModelPricing = {
  provider: Provider;
  id: string;
  label: string;
  size: "flagship" | "mid" | "small";
  longContextAbove: number;
  standard: {
    short: TokenRates;
    long: TokenRates;
  };
  batch: {
    short: TokenRates;
    long: TokenRates;
  };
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
  return { input, output, cacheRead, cacheWrite30m, cacheWrite12h };
}

const sourceUrl = "https://developers.openai.com/api/docs/pricing";
const checkedOn = "2026-12-17";

export const modelPricing: ModelPricing[] = [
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
    sourceUrl,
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
    sourceUrl,
    checkedOn,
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
    sourceUrl,
    checkedOn,
  },
];