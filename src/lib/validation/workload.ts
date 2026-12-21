import { z } from "zod";

export const catalogueProviderSchema = z.enum([
  "openai",
  "anthropic",
  "google",
  "mistral",
  "deepseek",
  "groq",
]);

export const providerSchema = z.enum([...catalogueProviderSchema.options, "custom"]);

export const taskSchema = z.enum([
  "chat",
  "classification-extraction",
  "summarisation",
  "code-generation",
  "rag",
  "agentic",
]);

export const qualitySchema = z.enum([
  "frontier",
  "good-enough",
  "cheapest",
]);

const customPricingSchema = z.object({
  providerName: z.string().trim().min(1).max(80),
  inputPerMillion: z.number().finite().min(0).max(1_000_000),
  outputPerMillion: z.number().finite().min(0).max(1_000_000),
}).strict();

export const workloadSchema = z.object({
  provider: providerSchema,
  model: z.string().trim().min(1).max(128),
  requests: z.number().int().positive().max(1_000_000_000),
  inputTokens: z.number().nonnegative().max(10_000_000),
  outputTokens: z.number().nonnegative().max(10_000_000),
  task: taskSchema,
  quality: qualitySchema,
  repeatedPrefixPercent: z.number().min(0).max(100),
  batchPercent: z.number().min(0).max(100),
  customPricing: customPricingSchema.optional(),
}).superRefine((line, ctx) => {
  if (line.provider === "custom" && !line.customPricing) {
    ctx.addIssue({ code: "custom", path: ["customPricing"], message: "Enter your model's token prices." });
  }
  if (line.provider !== "custom" && line.customPricing) {
    ctx.addIssue({ code: "custom", path: ["customPricing"], message: "Custom prices require a custom model." });
  }
});

export const workloadsSchema = z.array(workloadSchema).min(1).max(50);

export type Workload = z.infer<typeof workloadSchema>;
export type Provider = z.infer<typeof providerSchema>;
