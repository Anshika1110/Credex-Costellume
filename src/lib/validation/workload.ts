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
  model: z.string().trim().min(1),
  requests: z.number().int().positive(),
  inputTokens: z.number().nonnegative(),
  outputTokens: z.number().nonnegative(),
  task: taskSchema,
  quality: qualitySchema,
  repeatedPrefixPercent: z.number().min(0).max(100),
  batchPercent: z.number().min(0).max(100),
});

export const workloadsSchema = z.array(workloadSchema).min(1);

export type Workload = z.infer<typeof workloadSchema>;
export type Provider = z.infer<typeof providerSchema>;