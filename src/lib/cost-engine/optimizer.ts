import { modelPricing, type ModelPricing } from "../../data/model-pricing";
import { meetsTier, supportsEasyRouting } from "../model-tiers/tiers";
import { workloadSchema, type Workload } from "../validation/workload";
import { calculateMonthlyCost } from "./monthly-cost";

export const ROUTING_SHARE = 0.2;
export const CACHE_HIT_SHARE = 0.9;
export const COMMITTED_DISCOUNT = 0.2;
const CACHE_STORAGE_HOURS = 1;
const ALTERNATIVE_INPUT_LIMIT = 128_000;
const MILLION = 1_000_000;

export type Lever = "downgrade" | "routing" | "caching" | "batch" | "committed";
export const levers: Lever[] = ["downgrade", "routing", "caching", "batch", "committed"];
export type Savings = Record<Lever, number>;

type RateSet = ModelPricing["standard"]["short"];
type Segment = { model: ModelPricing; fraction: number };

export type ModelOption = {
  id: string;
  label: string;
  provider: ModelPricing["provider"];
  tier: ModelPricing["size"];
  monthlyCost: number;
  sourceUrl: string;
  tradeOff: string;
};

export type LineEstimate = {
  currentModel: string;
  recommendedModel: string;
  currentCost: number;
  optimisedCost: number;
  savings: Savings;
  options: ModelOption[];
  routedModel?: string;
  reason: string;
};

export type OptimisationReport = {
  currentCost: number;
  optimisedCost: number;
  monthlySavings: number;
  annualSavings: number;
  savings: Savings;
  lines: LineEstimate[];
};

function emptySavings(): Savings {
  return { downgrade: 0, routing: 0, caching: 0, batch: 0, committed: 0 };
}

function ratesFor(model: ModelPricing, inputTokens: number, batch: boolean): RateSet | undefined {
  const prices = batch ? model.batch : model.standard;
  if (!prices) return undefined;
  if (model.longContextAbove !== undefined && inputTokens > model.longContextAbove) {
    return prices.long;
  }
  return prices.short;
}

function standardCost(model: ModelPricing, line: Workload, fraction: number): number {
  const rates = ratesFor(model, line.inputTokens, false);
  if (!rates) throw new RangeError("No standard price for this context length.");
  // A fractional request count represents an expected share of monthly traffic.
  const perRequest = calculateMonthlyCost({
    requests: 1,
    inputTokens: line.inputTokens,
    outputTokens: line.outputTokens,
    inputPricePerMillion: rates.input,
    outputPricePerMillion: rates.output,
  });
  const cost = perRequest * line.requests * fraction;
  if (!Number.isFinite(cost)) throw new RangeError("Cost exceeds the supported range.");
  return cost;
}

function trafficCost(
  model: ModelPricing,
  line: Workload,
  fraction: number,
  batch: boolean,
  cache: boolean,
): number {
  const rates = ratesFor(model, line.inputTokens, batch);
  if (!rates) return Infinity;
  const requests = line.requests * fraction;
  if (requests === 0) return 0;
  const uncached = requests * (line.inputTokens * rates.input + line.outputTokens * rates.output) / MILLION;
  if (!cache || rates.cacheRead === undefined || line.repeatedPrefixPercent === 0) return uncached;

  const prefix = line.inputTokens * line.repeatedPrefixPercent / 100;
  // At least one request-equivalent must establish the cache.
  const readShare = Math.max(0, Math.min(CACHE_HIT_SHARE, 1 - 1 / requests));
  const writeRate = rates.cacheWrite30m ?? rates.cacheWrite5m ??
    (model.cacheStoragePerMillionTokenHour !== undefined ? model.standard.short.input : rates.input);
  const prefixCost = prefix * (readShare * rates.cacheRead + (1 - readShare) * writeRate);
  const ordinaryInput = (line.inputTokens - prefix) * rates.input;
  // Explicit Gemini caches incur storage. Assume one hour per ten requests.
  const storage = model.cacheStoragePerMillionTokenHour === undefined || model.implicitCacheOnly
    ? 0
    : prefix * (1 - readShare) * model.cacheStoragePerMillionTokenHour * CACHE_STORAGE_HOURS;
  const cached = requests * (ordinaryInput + prefixCost + line.outputTokens * rates.output + storage) / MILLION;
  // Use caching only when its estimated write and storage costs pay off.
  return Math.min(uncached, cached);
}

function canBatch(model: ModelPricing, line: Workload): boolean {
  return !!ratesFor(model, line.inputTokens, true) &&
    (model.batchWindowHours === undefined || model.batchWindowHours.min <= 24);
}

function sumPlan(segments: Segment[], line: Workload, cache: boolean, batch: boolean): number {
  return segments.reduce((total, segment) => {
    const eligible = batch && canBatch(segment.model, line) ? line.batchPercent / 100 : 0;
    const normalFraction = segment.fraction * (1 - eligible);
    const batchFraction = segment.fraction * eligible;
    const normal = trafficCost(segment.model, line, normalFraction, false, cache);
    if (!batchFraction) return total + normal;
    const standardEligible = trafficCost(segment.model, line, batchFraction, false, cache);
    const batchEligible = trafficCost(segment.model, line, batchFraction, true, cache);
    return total + normal + Math.min(standardEligible, batchEligible);
  }, 0);
}

function fitsContext(model: ModelPricing, line: Workload): boolean {
  return model.contextWindowTokens === undefined ||
    line.inputTokens + line.outputTokens <= model.contextWindowTokens;
}

function lowerCost(previous: number, candidate: number): number {
  // Equivalent calculations can differ by a few floating-point units.
  const tolerance = Number.EPSILON * Math.max(Math.abs(previous), Math.abs(candidate)) * 8;
  return previous - candidate <= tolerance ? previous : candidate;
}

function eligibleModels(line: Workload, catalogue: ModelPricing[]): ModelPricing[] {
  // Limit recommendations to a conservative shared context size until per-model limits are recorded.
  return catalogue.filter((model) =>
    !model.availability && !model.specialty && !model.inputOnly && fitsContext(model, line) &&
    line.inputTokens <= ALTERNATIVE_INPUT_LIMIT &&
    meetsTier(model, line.task, line.quality) &&
    !!ratesFor(model, line.inputTokens, false),
  );
}

export function optimiseLine(line: Workload, catalogue: ModelPricing[] = modelPricing): LineEstimate {
  const validated = workloadSchema.parse(line);
  const custom = validated.provider === "custom" ? validated.customPricing : undefined;
  const current: ModelPricing | undefined = custom ? {
    provider: "custom", id: validated.model,
    label: `${custom.providerName} · ${validated.model}`,
    size: "mid", specialty: true,
    standard: { short: { input: custom.inputPerMillion, output: custom.outputPerMillion } },
    sourceUrl: "", checkedOn: "",
  } : catalogue.find((model) => model.id === validated.model && model.provider === validated.provider);
  if (!current) throw new RangeError("The current model is not in the pricing catalogue.");

  if (!fitsContext(current, validated)) {
    throw new RangeError("The token counts exceed this model's context window.");
  }
  if (current.inputOnly && validated.outputTokens !== 0) {
    throw new RangeError("Input-only models require zero output tokens.");
  }
  const currentCost = standardCost(current, validated, 1);
  const candidates = (current.specialty && !custom ? [] : eligibleModels(validated, catalogue))
    .map((model) => ({ model, cost: standardCost(model, validated, 1) }))
    .sort((a, b) => a.cost - b.cost || a.model.id.localeCompare(b.model.id));
  const best = candidates[0];
  const selected = best && best.cost < currentCost ? best.model : current;
  const selectedCost = standardCost(selected, validated, 1);

  let segments: Segment[] = [{ model: selected, fraction: 1 }];
  let routedModel: string | undefined;
  if (!selected.availability && !selected.specialty && supportsEasyRouting(validated.task, validated.quality) &&
    meetsTier(selected, validated.task, validated.quality) &&
    validated.inputTokens <= ALTERNATIVE_INPUT_LIMIT) {
    const small = catalogue
      .filter((model) => !model.availability && !model.specialty && !model.inputOnly &&
        fitsContext(model, validated) && model.size === "small" && model.id !== selected.id &&
        !!ratesFor(model, validated.inputTokens, false))
      .map((model) => ({ model, cost: standardCost(model, validated, 1) }))
      .sort((a, b) => a.cost - b.cost || a.model.id.localeCompare(b.model.id))[0];
    if (small && small.cost < selectedCost) {
      routedModel = small.model.label;
      segments = [
        { model: selected, fraction: 1 - ROUTING_SHARE },
        { model: small.model, fraction: ROUTING_SHARE },
      ];
    }
  }

  const routedCost = routedModel ? lowerCost(selectedCost, sumPlan(segments, validated, false, false)) : selectedCost;
  const cachedCost = lowerCost(routedCost, sumPlan(segments, validated, true, false));
  const batchCost = lowerCost(cachedCost, sumPlan(segments, validated, true, true));
  if (![currentCost, selectedCost, routedCost, cachedCost, batchCost].every(Number.isFinite)) {
    throw new RangeError("Cost exceeds the supported range.");
  }
  const committedCost = selected.specialty ? batchCost : batchCost * (1 - COMMITTED_DISCOUNT);
  const savings: Savings = {
    downgrade: Math.max(0, currentCost - selectedCost),
    routing: Math.max(0, selectedCost - routedCost),
    caching: Math.max(0, routedCost - cachedCost),
    batch: Math.max(0, cachedCost - batchCost),
    committed: Math.max(0, batchCost - committedCost),
  };

  const options = candidates.slice(0, 3).map(({ model, cost }) => ({
    id: model.id,
    label: model.label,
    provider: model.provider,
    tier: model.size,
    monthlyCost: cost,
    sourceUrl: model.sourceUrl,
    tradeOff: model.size === "small"
      ? "Lower-capacity tier. Test on representative inputs."
      : model.size === "mid"
        ? "Balanced tier. Complex outputs may need a stronger model."
        : "Highest estimated capability tier. Typically costs more.",
  }));

  const reason = selected !== current
    ? custom
      ? "Your baseline uses your supplied prices. The suggested catalogue model meets the task's estimated tier; verify quality and availability before switching."
      : "Lowest standard-price model meeting the task's estimated quality tier. Evaluate output quality before switching."
    : custom
      ? "This estimate uses your supplied token prices. Custom models have no verified quality or discount information."
      : current.specialty
      ? "This specialized model is estimated on its own. General-purpose substitutions are not evaluated."
      : !meetsTier(current, validated.task, validated.quality)
      ? "The current model falls below the estimated quality tier. No cheaper qualifying alternative was found."
      : candidates.length === 0
        ? "No alternative meets the current tier and conservative context limit."
        : "The current model is at or below the cost of eligible alternatives. Review quality with your own evaluations.";

  return {
    currentModel: current.label,
    recommendedModel: selected.label,
    currentCost,
    optimisedCost: committedCost,
    savings,
    options,
    ...(routedModel ? { routedModel } : {}),
    reason,
  };
}

export function optimiseWorkloads(lines: Workload[], catalogue: ModelPricing[] = modelPricing): OptimisationReport {
  if (lines.length === 0) throw new RangeError("Add at least one workload.");
  const estimates = lines.map((line) => optimiseLine(line, catalogue));
  const currentCost = estimates.reduce((sum, line) => sum + line.currentCost, 0);
  const optimisedCost = estimates.reduce((sum, line) => sum + line.optimisedCost, 0);
  const savings = emptySavings();
  for (const line of estimates) {
    for (const lever of levers) savings[lever] += line.savings[lever];
  }
  const monthlySavings = currentCost - optimisedCost;
  if (![currentCost, optimisedCost, monthlySavings * 12].every(Number.isFinite)) {
    throw new RangeError("Total cost exceeds the supported range.");
  }
  return { currentCost, optimisedCost, monthlySavings, annualSavings: monthlySavings * 12, savings, lines: estimates };
}
