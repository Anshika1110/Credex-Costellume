import { z } from "zod";
import { providerSchema } from "../validation/workload";

const money = z.number().finite().nonnegative();
const savingsSchema = z.object({
  downgrade: money, routing: money, caching: money, batch: money, committed: money,
}).strict();
const optionSchema = z.object({
  id: z.string(), label: z.string(), provider: providerSchema,
  tier: z.enum(["flagship", "mid", "small"]),
  monthlyCost: money, sourceUrl: z.url(), tradeOff: z.string(),
}).strict();
const lineSchema = z.object({
  currentModel: z.string(), recommendedModel: z.string(),
  currentCost: money, optimisedCost: money, savings: savingsSchema,
  options: z.array(optionSchema).max(3), routedModel: z.string().optional(),
  reason: z.string(),
}).strict();
export const optimisationReportSchema = z.object({
  currentCost: money, optimisedCost: money, monthlySavings: money, annualSavings: money,
  savings: savingsSchema, lines: z.array(lineSchema).min(1).max(50),
}).strict();

export const estimateResponseSchema = z.object({ report: optimisationReportSchema }).strict();
