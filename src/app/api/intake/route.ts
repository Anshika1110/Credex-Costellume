import { handleIntake } from "@/lib/intake/server";

export async function POST(request: Request) {
  return handleIntake(request, { env: process.env, fetcher: fetch });
}
