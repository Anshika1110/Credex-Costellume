import type { ModelPricing } from "../../data/model-pricing";
import type { Workload } from "../validation/workload";

export type ModelSize = ModelPricing["size"];
export type Task = Workload["task"];
export type Quality = Workload["quality"];

const sizeRank: Record<ModelSize, number> = {
  small: 0,
  mid: 1,
  flagship: 2,
};

// Conservative starting points for evaluation, not measured quality guarantees.
export const minimumTier: Record<Task, Record<Quality, ModelSize>> = {
  chat: { frontier: "flagship", "good-enough": "mid", cheapest: "small" },
  "classification-extraction": { frontier: "flagship", "good-enough": "small", cheapest: "small" },
  summarisation: { frontier: "flagship", "good-enough": "mid", cheapest: "small" },
  "code-generation": { frontier: "flagship", "good-enough": "mid", cheapest: "mid" },
  rag: { frontier: "flagship", "good-enough": "mid", cheapest: "mid" },
  agentic: { frontier: "flagship", "good-enough": "flagship", cheapest: "mid" },
};

export function meetsTier(model: ModelPricing, task: Task, quality: Quality): boolean {
  return sizeRank[model.size] >= sizeRank[minimumTier[task][quality]];
}

export function supportsEasyRouting(task: Task, quality: Quality): boolean {
  return quality !== "frontier" &&
    (task === "chat" || task === "classification-extraction" || task === "summarisation");
}
