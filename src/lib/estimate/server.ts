import { z } from "zod";
import { optimiseWorkloads } from "../cost-engine/optimizer";
import { estimateResponseSchema } from "../cost-engine/report-schema";
import { readLimitedJson } from "../http/json";
import { isSameOrigin } from "../http/origin";
import { workloadSchema } from "../validation/workload";

const MAX_ESTIMATE_BODY_BYTES = 48_000;
const requestSchema = z.object({
  workloads: z.array(workloadSchema.strict()).min(1).max(50),
}).strict();

function reply(status: number, error: string) {
  return Response.json({ error }, { status, headers: { "Cache-Control": "no-store" } });
}

export async function handleEstimate(request: Request): Promise<Response> {
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return reply(415, "Send a JSON workload.");
  }
  if (!isSameOrigin(request)) {
    return reply(403, "This request is not allowed.");
  }
  let input: z.infer<typeof requestSchema>;
  try {
    const parsed = requestSchema.safeParse(await readLimitedJson(request, MAX_ESTIMATE_BODY_BYTES));
    if (!parsed.success) return reply(400, "Check the workload fields and try again.");
    input = parsed.data;
  } catch (error) {
    return error instanceof RangeError
      ? reply(413, "This estimate is too large. Use fewer workloads.")
      : reply(400, "The workload request could not be read.");
  }
  try {
    const result = estimateResponseSchema.parse({ report: optimiseWorkloads(input.workloads) });
    return Response.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof RangeError) return reply(422, "Check the selected models and token values.");
    return reply(500, "The estimate could not be calculated. Try again.");
  }
}
