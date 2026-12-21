import { z } from "zod";
import { modelPricing } from "../../data/model-pricing";
import {
  catalogueProviderSchema,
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
  custom: "Custom provider",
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
  customProvider: z.string().optional(),
  customProviderChoice: catalogueProviderSchema.optional(),
  customInputPrice: z.string().optional(),
  customOutputPrice: z.string().optional(),
});

export type WorkloadDraft = z.infer<typeof draftSchema>;

// A manually priced model can still belong to a known provider.
export function pickerProvider(draft: WorkloadDraft): Provider {
  return draft.provider === "custom" ? draft.customProviderChoice ?? "custom" : draft.provider;
}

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
    ...(draft.provider === "custom" ? { customPricing: {
      providerName: draft.customProvider ?? "",
      inputPerMillion: numberFromInput(draft.customInputPrice ?? ""),
      outputPerMillion: numberFromInput(draft.customOutputPrice ?? ""),
    } } : {}),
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
      if (field === "customPricing") {
        const customField = {
          providerName: "customProvider",
          inputPerMillion: "customInputPrice",
          outputPerMillion: "customOutputPrice",
        }[String(issue.path[2])];
        errors[`${index}.${customField ?? "customProvider"}`] =
          "Enter a provider name and valid non-negative USD prices per million tokens.";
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
    if (draft.provider === "custom") return;
    const model = modelsForProvider(draft.provider).find((item) => item.id === draft.model);
    if (!model) {
      errors[`${index}.model`] = "Select a model from the chosen provider.";
    } else if (model.inputOnly && numberFromInput(draft.outputTokens) !== 0) {
      errors[`${index}.outputTokens`] = "Input-only models require zero output tokens.";
    } else if (model.contextWindowTokens !== undefined &&
      numberFromInput(draft.inputTokens) + numberFromInput(draft.outputTokens) > model.contextWindowTokens) {
      errors[`${index}.inputTokens`] = `Input and output together must fit within ${model.contextWindowTokens} tokens.`;
    }
  });

  if (!parsed.success || Object.keys(errors).length > 0) {
    return { success: false, errors };
  }
  return { success: true, workloads: parsed.data };
}
