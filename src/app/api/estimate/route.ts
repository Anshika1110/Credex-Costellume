import { handleEstimate } from "@/lib/estimate/server";

export async function POST(request: Request) {
  return handleEstimate(request);
}
