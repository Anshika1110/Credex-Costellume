import { z } from "zod";

export const providerSchema = z.enum([
  "openai",
  "anthropic",
  "google",
  "mistral",
  "deepseek",
  "groq",
]);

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
});

export const workloadsSchema = z.array(workloadSchema).min(1).max(50);

export type Workload = z.infer<typeof workloadSchema>;
export type Provider = z.infer<typeof providerSchema>;