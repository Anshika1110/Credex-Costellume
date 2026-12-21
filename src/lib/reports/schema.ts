import { z } from "zod";
import { optimiseWorkloads, levers } from "../cost-engine/optimizer";
import { workloadSchema, type Workload } from "../validation/workload";
import { optimisationReportSchema } from "../cost-engine/report-schema";

export const reportSlugSchema = z.string().regex(/^[A-Za-z0-9_-]{32}$/);
export const spendBands = ["under-100", "100-999", "1000-9999", "10000-plus"] as const;
const publicWorkload = workloadSchema.safeExtend({
  model: z.string().min(1).max(128),
  requests: z.number().int().positive().max(1_000_000_000),
  inputTokens: z.number().min(0).max(10_000_000),
  outputTokens: z.number().min(0).max(10_000_000),
}).strict();
export const publicSnapshotSchema = z.object({
  version: z.literal(1),
  workloads: z.array(publicWorkload).min(1).max(50),
  estimate: optimisationReportSchema,
}).strict().refine((snapshot) => snapshot.workloads.length === snapshot.estimate.lines.length, {
  message: "Workload and estimate lines must match.",
});

export const leadRequestSchema = z.object({
  email: z.string().trim().max(254).pipe(z.email()).transform((value) => value.toLowerCase()),
  company: z.string().trim().max(120).optional(),
  role: z.string().trim().max(80).optional(),
  spendBand: z.enum(spendBands).optional(),
  interest: z.enum(["report-only", "call", "price-alert"]).default("report-only"),
  publishConsent: z.literal(true),
  workloads: z.array(publicWorkload).min(1).max(50),
}).strict();

export type PublicSnapshot = z.infer<typeof publicSnapshotSchema>;
export type LeadRequest = z.infer<typeof leadRequestSchema>;

export function createPublicSnapshot(workloads: Workload[]): PublicSnapshot {
  // Recalculate on the server using only validated workload fields.
  const snapshot = publicSnapshotSchema.parse({
    version: 1, workloads, estimate: optimiseWorkloads(workloads),
  });
  const sumsAgree = levers.every((lever) => Number.isFinite(snapshot.estimate.savings[lever]));
  if (!sumsAgree) throw new RangeError("Invalid estimate.");
  return snapshot;
}
