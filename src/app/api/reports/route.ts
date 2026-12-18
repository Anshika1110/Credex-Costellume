import { handleSaveReport, reportDependencies } from "@/lib/reports/server";

export async function POST(request: Request) {
  return handleSaveReport(request, reportDependencies());
}
