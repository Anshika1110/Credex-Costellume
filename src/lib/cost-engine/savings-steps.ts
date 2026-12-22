import type { Lever, Savings } from "./optimizer";

export const savingsSteps: { key: Lever; label: string; detail: string }[] = [
  { key: "downgrade", label: "Model choice", detail: "A lower-cost model meets the estimated task and quality tier. Check its output on your own examples." },
  { key: "routing", label: "Routing", detail: "Where eligible, the estimate routes 20% of traffic to a smaller model." },
  { key: "caching", label: "Caching", detail: "Reusing repeated prompt prefixes can reduce input costs after cache writes and storage." },
  { key: "batch", label: "Batch", detail: "Requests that can wait may use batch pricing when it is cheaper." },
  { key: "committed", label: "Commitment", detail: "The estimate assumes a 20% commitment discount where applicable. Actual terms may vary." },
];

export function calculateSavingsSteps(currentCost: number, savings: Savings) {
  let remaining = currentCost;
  return savingsSteps.map((step) => {
    const before = remaining;
    const saved = savings[step.key];
    const after = Math.max(0, before - saved);
    remaining = after;
    return {
      ...step, before, saved, after,
      remainingPercent: currentCost > 0 ? Math.min(100, after / currentCost * 100) : 0,
    };
  });
}
