import { z } from "zod";
import { modelPricing } from "../../data/model-pricing";
import {
  providerSchema,
  qualitySchema,
  taskSchema,
  workloadsSchema,
  type Provider,
  type Workload,
} from "../validation/workload";

export const providerLabels: Record<Provider, string> = {
  openai: "OpenAI",
  anthropic: "Anthropic",
  google: "Google Gemini",
  mistral: "Mistral",
  deepseek: "DeepSeek",
  groq: "Groq",
};

export const taskLabels = {
  chat: "Chat",
  "classification-extraction": "Classification / extraction",
  summarisation: "Summarisation",
  "code-generation": "Code generation",
  rag: "RAG / Q&A",
  agentic: "Agentic / multi-step",
} satisfies Record<Workload["task"], string>;

export const qualityLabels = {
  frontier: "Must stay frontier",
  "good-enough": "Good enough is fine",
  cheapest: "Cheapest that works",
} satisfies Record<Workload["quality"], string>;

export const draftFieldSchema = z.enum([
  "provider", "model", "requests", "inputTokens", "outputTokens",
  "task", "quality", "repeatedPrefixPercent", "batchPercent",
]);
export type DraftField = z.infer<typeof draftFieldSchema>;

const draftSchema = z.object({
  id: z.string().min(1),
  provider: providerSchema,
  model: z.string(),
  requests: z.string(),
  inputTokens: z.string(),
  outputTokens: z.string(),
  task: taskSchema,
  quality: qualitySchema,
  repeatedPrefixPercent: z.string(),
  batchPercent: z.string(),
  inferredFields: z.array(draftFieldSchema).optional(),
  reviewed: z.boolean().optional(),
});

export type WorkloadDraft = z.infer<typeof draftSchema>;

export function modelsForProvider(provider: Provider) {
  return modelPricing.filter((model) => model.provider === provider);
}

export function createDraft(id: string): WorkloadDraft {
  return {
    id,
    provider: "openai",
    model: modelsForProvider("openai")[0]?.id ?? "",
    requests: "10000",
    inputTokens: "1000",
    outputTokens: "300",
    task: "chat",
    quality: "good-enough",
    repeatedPrefixPercent: "0",
    batchPercent: "0",
  };
}

export function nextDraftId(drafts: WorkloadDraft[]): string {
  let index = 1;
  while (drafts.some((draft) => draft.id === `workload-${index}`)) index += 1;
  return `workload-${index}`;
}

export function restoreDrafts(raw: string | null): WorkloadDraft[] | null {
  if (!raw) return null;
  try {
    const parsed = z.array(draftSchema).min(1).max(50).safeParse(JSON.parse(raw));
    if (!parsed.success || new Set(parsed.data.map((draft) => draft.id)).size !== parsed.data.length) {
      return null;
    }
    return parsed.data;
  } catch {
    return null;
  }
}

function numberFromInput(value: string): number {
  return value.trim() === "" ? NaN : Number(value);
}

export type DraftValidation =
  | { success: true; workloads: Workload[] }
  | { success: false; errors: Record<string, string> };

const fieldLabels: Record<string, string> = {
  requests: "Monthly requests",
  inputTokens: "Average input tokens",
  outputTokens: "Average output tokens",
  repeatedPrefixPercent: "Repeated prefix",
  batchPercent: "Batch-eligible requests",
};

export function validateDrafts(drafts: WorkloadDraft[]): DraftValidation {
  const values = drafts.map((draft) => ({
    provider: draft.provider,
    model: draft.model,
    task: draft.task,
    quality: draft.quality,
    requests: numberFromInput(draft.requests),
    inputTokens: numberFromInput(draft.inputTokens),
    outputTokens: numberFromInput(draft.outputTokens),
    repeatedPrefixPercent: numberFromInput(draft.repeatedPrefixPercent),
    batchPercent: numberFromInput(draft.batchPercent),
  }));
  const parsed = workloadsSchema.safeParse(values);
  const errors: Record<string, string> = {};

  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const [index, field] = issue.path;
      if (typeof index !== "number" || typeof field !== "string") {
        errors.form = "Add at least one valid workload.";
        continue;
      }
      const label = fieldLabels[field];
      if (label) {
        errors[`${index}.${field}`] = field === "requests"
          ? `${label} must be a whole number from 1 to 1 billion.`
          : field.endsWith("Percent")
            ? `${label} must be between 0 and 100.`
            : `${label} must be between 0 and 10 million.`;
      } else {
        errors[`${index}.${field}`] = `Select a valid ${field}.`;
      }
    }
  }

  drafts.forEach((draft, index) => {
    if (!modelsForProvider(draft.provider).some((model) => model.id === draft.model)) {
      errors[`${index}.model`] = "Select a model from the chosen provider.";
    }
  });

  if (!parsed.success || Object.keys(errors).length > 0) {
    return { success: false, errors };
  }
  return { success: true, workloads: parsed.data };
}
