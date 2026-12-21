import { modelPricing } from "../../data/model-pricing";
import { providerSchema, type Provider } from "../validation/workload";
import { providerLabels } from "./draft";

export function findPricedModel(id: string) {
  return modelPricing.find((model) => model.id === id);
}

export function moveActiveOption(current: number, direction: 1 | -1, count: number): number {
  if (count <= 0) return -1;
  if (current < 0 || current >= count) return direction === 1 ? 0 : count - 1;
  return (current + direction + count) % count;
}

export function groupedModelOptions(query: string, selectedId: string, provider?: Provider) {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const available = modelPricing.filter((model) => !provider || model.provider === provider);
  const matches = available.filter((model) => {
    const text = `${model.label} ${model.id} ${providerLabels[model.provider]} ${model.size} ${model.availability ?? ""}`.toLowerCase();
    return terms.every((term) => text.includes(term));
  });
  const matchingIds = new Set(matches.map((model) => model.id));
  const groups = providerSchema.options.filter((item) => !provider || item === provider).map((item) => ({
    provider: item,
    label: providerLabels[item],
    models: available.filter((model) =>
      model.provider === item && (matchingIds.has(model.id) || model.id === selectedId)),
  })).filter((group) => group.models.length > 0);
  return { groups, matchCount: matches.length, total: available.length };
}
