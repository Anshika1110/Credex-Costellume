import { optimiseWorkloads, type Savings } from "../cost-engine/optimizer";
import type { Workload } from "../validation/workload";

type ExampleDefinition = {
  id: string;
  label: string;
  description: string;
  workload: Workload;
};

const definitions: ExampleDefinition[] = [
  {
    id: "support",
    label: "Support chat",
    description: "40,000 monthly support conversations",
    workload: {
      provider: "openai", model: "gpt-6.3-astra", requests: 40_000,
      inputTokens: 3000, outputTokens: 350, task: "chat", quality: "good-enough",
      repeatedPrefixPercent: 60, batchPercent: 0,
    },
  },
  {
    id: "tagging",
    label: "Ticket tagging",
    description: "200,000 monthly ticket classifications",
    workload: {
      provider: "anthropic", model: "claude-opus-5-5", requests: 200_000,
      inputTokens: 400, outputTokens: 40, task: "classification-extraction", quality: "cheapest",
      repeatedPrefixPercent: 25, batchPercent: 100,
    },
  },
  {
    id: "documents",
    label: "Document review",
    description: "12,000 monthly document summaries",
    workload: {
      provider: "google", model: "gemini-4-carbon", requests: 12_000,
      inputTokens: 8000, outputTokens: 600, task: "summarisation", quality: "good-enough",
      repeatedPrefixPercent: 15, batchPercent: 50,
    },
  },
];

export type LandingExample = {
  id: string;
  label: string;
  description: string;
  currentCost: number;
  optimisedCost: number;
  monthlySavings: number;
  annualSavings: number;
  savings: Savings;
};

export function landingExamples(): LandingExample[] {
  return definitions.map(({ id, label, description, workload }) => {
    const report = optimiseWorkloads([workload]);
    return {
      id, label, description, currentCost: report.currentCost,
      optimisedCost: report.optimisedCost, monthlySavings: report.monthlySavings,
      annualSavings: report.annualSavings,
      savings: report.savings,
    };
  });
}
