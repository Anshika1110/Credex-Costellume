import type { ModelPricing } from "./model-pricing";

type Rates = ModelPricing["standard"]["short"];
const checkedOn = "2026-12-21";
const sources = {
  openai: "https://developers.openai.com/api/docs/pricing",
  anthropic: "https://platform.claude.com/docs/en/about-claude/pricing",
  google: "https://ai.google.dev/gemini-api/docs/pricing",
  mistral: "https://docs.mistral.ai/inference/pricing",
  groq: "https://console.groq.com/docs/models",
};

const rate = (input: number, output: number, cacheRead?: number): Rates => ({
  input, output, ...(cacheRead === undefined ? {} : { cacheRead }),
});
const claude = (input: number, output: number, cacheRead: number): Rates => ({
  input, output, cacheRead, cacheWrite5m: input * 1.25, cacheWrite1h: input * 2,
});
const openai = (input: number, output: number, cacheRead: number): Rates => ({
  input, output, cacheRead, cacheWrite30m: input * 1.25, cacheWrite12h: input * 2.5,
});
const half = (r: Rates): Rates => Object.fromEntries(
  Object.entries(r).map(([key, value]) => [key, value / 2]),
) as Rates;

function entry(
  provider: keyof typeof sources, id: string, label: string,
  size: ModelPricing["size"], standard: Rates, batch?: Rates,
  extra: Partial<ModelPricing> = {},
): ModelPricing {
  return {
    provider, id, label, size, standard: { short: standard },
    ...(batch ? { batch: { short: batch } } : {}),
    sourceUrl: sources[provider], checkedOn, ...extra,
  };
}
function halfBatch(
  provider: keyof typeof sources, id: string, label: string,
  size: ModelPricing["size"], standard: Rates, extra: Partial<ModelPricing> = {},
): ModelPricing {
  return entry(provider, id, label, size, standard, half(standard), extra);
}

const astraShort = openai(8, 40, 0.4);
const astraLong = openai(16, 60, 0.8);
function astraConfig(id: string, label: string, extra: Partial<ModelPricing> = {}) {
  return entry("openai", id, label, "flagship", astraShort, extra.availability ? undefined : half(astraShort), {
    longContextAbove: 272_000, ...(extra.availability ? { specialty: true } : {}), ...extra,
    standard: { short: astraShort, long: astraLong },
    ...(extra.availability ? {} : { batch: { short: half(astraShort), long: half(astraLong) } }),
  });
}

const geminiProShort = rate(2, 12, 0.2);
const geminiProLong = rate(4, 18, 0.4);
function geminiPro(id: string, label: string) {
  return entry("google", id, label, "flagship", geminiProShort, rate(1, 6, 0.2), {
    availability: "preview", longContextAbove: 200_000,
    cacheStoragePerMillionTokenHour: 4.5,
    standard: { short: geminiProShort, long: geminiProLong },
    batch: { short: rate(1, 6, 0.2), long: rate(2, 9, 0.4) },
  });
}

export const expandedModels: ModelPricing[] = [
  // Public text models and separately priced restricted configurations.
  astraConfig("gpt-6.2-astra", "GPT-6.2 Astra"),
  astraConfig("gpt-6.2-astra-law", "GPT-6.2 Astra Law", { availability: "restricted" }),
  astraConfig("gpt-6.3-astra-healthcare", "GPT-6.3 Astra Healthcare", { availability: "restricted" }),
  astraConfig("gpt-6.2-astra-healthcare", "GPT-6.2 Astra Healthcare", { availability: "restricted" }),
  ...[
    ["gpt-6-cyber", "GPT-6 Cyber", 20, 100, 2],
    ["gpt-6-rosalind", "GPT-6 Rosalind", 10, 50, 1],
  ].map(([id, label, i, o, c]) => {
    const short = openai(Number(i), Number(o), Number(c));
    const long = openai(Number(i) * 2, Number(o) * 1.5, Number(c) * 2);
    return entry("openai", String(id), String(label), "flagship", short, undefined, {
      availability: "restricted", specialty: true, longContextAbove: 272_000,
      standard: { short, long },
    });
  }),
  entry("openai", "gpt-5.6-cyber", "GPT-5.6 Cyber", "flagship", {
    input: 12.5, output: 75, cacheRead: 1.25, cacheWrite30m: 15.625,
  }, undefined, {
    availability: "restricted", specialty: true, longContextAbove: 272_000,
    contextWindowTokens: 400_000,
    standard: {
      short: { input: 12.5, output: 75, cacheRead: 1.25, cacheWrite30m: 15.625 },
      long: { input: 25, output: 112.5, cacheRead: 2.5, cacheWrite30m: 31.25 },
    },
    sourceUrl: "https://developers.openai.com/api/docs/models/gpt-5.6-cyber",
  }),
  entry("openai", "chat-latest", "ChatGPT latest", "flagship", rate(5, 30, 0.5), undefined, { specialty: true }),
  ...[
    ["gpt-4o", "GPT-4o", "flagship", 2.5, 10, 1.25],
    ["gpt-4o-mini", "GPT-4o mini", "small", 0.15, 0.6, 0.075],
    ["gpt-4.1", "GPT-4.1", "flagship", 2, 8, 0.5],
    ["gpt-4.1-mini", "GPT-4.1 mini", "small", 0.4, 1.6, 0.1],
  ].map(([id, label, size, i, o, c]) => entry(
    "openai", String(id), String(label), size as ModelPricing["size"],
    rate(Number(i), Number(o), Number(c)), rate(Number(i) / 2, Number(o) / 2),
    { availability: "deprecated", sourceUrl: `https://developers.openai.com/api/docs/models/${id}` },
  )),

  ...[
    ["claude-mythos-5-2", "Claude Mythos 5.2", 8, 40, 0.2, "restricted"],
    ["claude-fable-5-1", "Claude Fable 5.1", 10, 50, 0.25, undefined],
    ["claude-mythos-5-1", "Claude Mythos 5.1", 10, 50, 0.25, "restricted"],
    ["claude-fable-5", "Claude Fable 5", 10, 50, 1, undefined],
    ["claude-mythos-5", "Claude Mythos 5", 10, 50, 1, "restricted"],
    ["claude-opus-5", "Claude Opus 5", 5, 25, 0.5, undefined],
    ["claude-opus-4-8", "Claude Opus 4.8", 5, 25, 0.5, undefined],
    ["claude-opus-4-7", "Claude Opus 4.7", 5, 25, 0.5, undefined],
    ["claude-opus-4-6", "Claude Opus 4.6", 5, 25, 0.5, undefined],
    ["claude-opus-4-5-20251101", "Claude Opus 4.5", 5, 25, 0.5, "deprecated"],
    ["claude-sonnet-5", "Claude Sonnet 5", 2, 10, 0.2, undefined],
    ["claude-sonnet-4-6", "Claude Sonnet 4.6", 3, 15, 0.3, undefined],
    ["claude-haiku-4-5-20251001", "Claude Haiku 4.5", 1, 5, 0.1, undefined],
  ].map(([id, label, i, o, c, access]) => {
    const size = String(id).includes("haiku") ? "small" : String(id).includes("sonnet") ? "mid" : "flagship";
    return halfBatch("anthropic", String(id), String(label), size,
      claude(Number(i), Number(o), Number(c)),
      access ? { availability: access as ModelPricing["availability"], specialty: access === "restricted" } : {});
  }),

  entry("google", "gemini-helium", "Gemini Helium", "mid", rate(1.5, 7.5, 0.075), rate(0.75, 3.75, 0.0375), { implicitCacheOnly: true }),
  entry("google", "gemini-3.6-flash", "Gemini 3.6 Flash", "mid", rate(0.75, 3.75, 0.075), rate(0.375, 1.875, 0.0375), {
    cacheStoragePerMillionTokenHour: 0.5, pricingReviewBy: "2026-12-31",
  }),
  entry("google", "gemini-3.1-flash-lite", "Gemini 3.1 Flash-Lite", "small", rate(0.25, 1.5, 0.025), rate(0.125, 0.75, 0.0125), {
    cacheStoragePerMillionTokenHour: 1,
  }),
  geminiPro("gemini-3.1-pro-preview", "Gemini 3.1 Pro"),
  geminiPro("gemini-3.1-pro-preview-customtools", "Gemini 3.1 Pro Custom Tools"),
  entry("google", "gemini-3-flash-preview", "Gemini 3 Flash", "mid", rate(0.5, 3, 0.05), rate(0.25, 1.5, 0.05), {
    availability: "preview", cacheStoragePerMillionTokenHour: 1,
  }),
  entry("google", "gemini-2.5-flash-lite", "Gemini 2.5 Flash-Lite", "small", rate(0.1, 0.4, 0.01), rate(0.05, 0.2, 0.01), {
    cacheStoragePerMillionTokenHour: 1,
  }),

  entry("mistral", "mistral-5-nano", "Mistral 5 Nano", "small", rate(0.105, 0.3, 0.0125), undefined, { availability: "preview" }),
  entry("mistral", "mistral-5-flash", "Mistral 5 Flash", "mid", rate(0.21, 0.6, 0.025), undefined, { availability: "preview" }),
  entry("mistral", "zai-glm-5-4", "GLM-5.4 on Mistral", "flagship", rate(1.4, 4.4, 0.18)),
  entry("mistral", "zai-glm-5-3-flash", "GLM 5.3 Flash on Mistral", "mid", rate(0.15, 0.5, 0.03)),
  entry("mistral", "deepseek-v4-1-flash-1017", "DeepSeek V4.1 Flash on Mistral", "mid", rate(0.3, 1.2, 0.007)),
  entry("mistral", "zai-glm-5-3", "GLM 5.3 on Mistral", "flagship", rate(1.4, 4.4, 0.14)),
  entry("mistral", "ministral-14b-2512", "Ministral 3 14B", "mid", rate(0.2, 0.2, 0.02)),
  entry("mistral", "ministral-8b-2512", "Ministral 3 8B", "small", rate(0.15, 0.15, 0.015)),

  entry("mistral", "codestral-2508", "Codestral", "mid", rate(0.3, 0.9, 0.03), undefined, {
    availability: "deprecated", specialty: true,
  }),
  // Input-only APIs use text tokens. They cannot be substituted for chat models.
  ...[
    ["openai", "text-embedding-3-small", "Text Embedding 3 Small", 0.02],
    ["openai", "text-embedding-3-large", "Text Embedding 3 Large", 0.13],
    ["openai", "text-embedding-ada-002", "Text Embedding Ada 002", 0.1],
    ["google", "gemini-embedding-2", "Gemini Embedding 2", 0.2],
    ["google", "gemini-embedding-001", "Gemini Embedding", 0.15],
    ["mistral", "codestral-embed", "Codestral Embed", 0.15],
    ["mistral", "mistral-embed", "Mistral Embed", 0.1],
  ].map(([provider, id, label, price]) => {
    const p = provider as keyof typeof sources;
    const input = Number(price);
    const batch = p === "google" ? rate(input / 2, 0) : undefined;
    return entry(p, String(id), String(label), "small", rate(input, 0), batch, {
      specialty: true, inputOnly: "embedding",
      ...(p === "openai" ? { sourceUrl: `https://developers.openai.com/api/docs/models/${id}` } : {}),
    });
  }),
  entry("google", "gemini-decision-2", "Gemini Decision 2", "small", rate(0.1, 0), undefined, {
    specialty: true, inputOnly: "decision",
  }),
  entry("google", "gemini-decision-1", "Gemini Decision 1", "small", rate(0.1, 0), undefined, {
    specialty: true, inputOnly: "decision",
  }),
  entry("mistral", "mistral-moderation-2603", "Mistral Moderation 2", "small", rate(0, 0), undefined, {
    specialty: true, inputOnly: "moderation", contextWindowTokens: 128_000,
  }),

  entry("groq", "meta-llama/llama-prompt-guard-2-22m", "Llama Prompt Guard 2 22M on Groq", "small", rate(0.03, 0.03), undefined, {
    availability: "preview", specialty: true, contextWindowTokens: 512,
  }),
  entry("groq", "meta-llama/llama-prompt-guard-2-86m", "Llama Prompt Guard 2 86M on Groq", "small", rate(0.04, 0.04), undefined, {
    availability: "preview", specialty: true, contextWindowTokens: 512,
  }),
  entry("groq", "openai/gpt-oss-safeguard-20b", "GPT OSS Safeguard 20B on Groq", "small", rate(0.17, 0.36, 0.085), undefined, {
    availability: "preview", specialty: true, contextWindowTokens: 131_072,
  }),
];
