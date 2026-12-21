import { z } from "zod";
import { modelPricing } from "../../data/model-pricing";
import { catalogueProviderSchema as providerSchema, qualitySchema, taskSchema } from "../validation/workload";
import {
  createDraft, draftFieldSchema, modelsForProvider,
  type DraftField, type WorkloadDraft,
} from "../workload-editor/draft";

import { MAX_INTAKE_LINES } from "./constants";

const extractedLineSchema = z.object({
  provider: providerSchema.nullable(),
  model: z.string().nullable(),
  requests: z.number().int().positive().nullable(),
  inputTokens: z.number().nonnegative().nullable(),
  outputTokens: z.number().nonnegative().nullable(),
  task: taskSchema.nullable(),
  quality: qualitySchema.nullable(),
  repeatedPrefixPercent: z.number().min(0).max(100).nullable(),
  batchPercent: z.number().min(0).max(100).nullable(),
  inferredFields: z.array(draftFieldSchema),
}).strict();

export const intakeOutputSchema = z.object({
  workloads: z.array(extractedLineSchema).min(1).max(MAX_INTAKE_LINES),
}).strict();

export type IntakeOutput = z.infer<typeof intakeOutputSchema>;

export function intakeJsonSchema() {
  const nullableEnum = (values: readonly string[]) => ({
    type: ["string", "null"], enum: [...values, null],
  });
  const number = { type: ["number", "null"] };
  const properties = {
    provider: nullableEnum(providerSchema.options),
    model: nullableEnum(modelPricing.map((model) => model.id)),
    requests: { type: ["integer", "null"] },
    inputTokens: number,
    outputTokens: number,
    task: nullableEnum(taskSchema.options),
    quality: nullableEnum(qualitySchema.options),
    repeatedPrefixPercent: number,
    batchPercent: number,
    inferredFields: {
      type: "array",
      items: { type: "string", enum: [...draftFieldSchema.options] },
    },
  };
  return {
    type: "object",
    additionalProperties: false,
    properties: {
      workloads: {
        type: "array",
        items: {
          type: "object",
          additionalProperties: false,
          properties,
          required: Object.keys(properties),
        },
      },
    },
    required: ["workloads"],
  };
}

// Keep unknown quantities blank so the user must supply them before calculation.
export function intakeToDrafts(output: IntakeOutput): WorkloadDraft[] {
  return output.workloads.map((line, index) => {
    const defaults = createDraft(`ai-${index + 1}`);
    const inferred = new Set<DraftField>(line.inferredFields);
    const matchedModel = modelPricing.find((model) => model.id === line.model);
    const provider = matchedModel?.provider ?? line.provider ?? defaults.provider;
    if (!line.provider || (matchedModel && matchedModel.provider !== line.provider)) inferred.add("provider");
    const model = matchedModel?.id ?? modelsForProvider(provider)[0]?.id ?? "";
    if (!matchedModel) inferred.add("model");

    function numeric(field: "requests" | "inputTokens" | "outputTokens" | "repeatedPrefixPercent" | "batchPercent") {
      if (line[field] !== null) return String(line[field]);
      inferred.add(field);
      return field === "repeatedPrefixPercent" || field === "batchPercent" ? "0" : "";
    }
    const requests = numeric("requests");
    const inputTokens = numeric("inputTokens");
    const outputTokens = matchedModel?.inputOnly ? "0" : numeric("outputTokens");
    if (matchedModel?.inputOnly && line.outputTokens !== 0) inferred.add("outputTokens");
    const repeatedPrefixPercent = numeric("repeatedPrefixPercent");
    const batchPercent = numeric("batchPercent");
    if (!line.task) inferred.add("task");
    if (!line.quality) inferred.add("quality");

    return {
      id: defaults.id,
      provider, model, requests, inputTokens, outputTokens,
      task: line.task ?? defaults.task,
      quality: line.quality ?? defaults.quality,
      repeatedPrefixPercent, batchPercent,
      inferredFields: [...inferred],
      reviewed: false,
    };
  });
}
