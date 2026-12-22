import { ImageResponse } from "next/og";
import BrandMark from "@/components/brand-mark";
import { readPublicReport } from "@/lib/reports/read";
import { formatUsd } from "@/lib/format/currency";

export const alt = "Costellume shared LLM cost report";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const result = await readPublicReport(slug);
  if (result.status !== "found") return new Response("Report unavailable", { status: 404 });
  const savings = formatUsd(result.snapshot.estimate.monthlySavings);
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column",
      justifyContent: "center", padding: 72, background: "#f0f7fb", color: "#142d40",
      fontFamily: "sans-serif" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 34, fontWeight: 700, color: "#142d40" }}>
        <BrandMark size={48} />Costellume
      </div>
      <div style={{ display: "flex", marginTop: 32, fontSize: 72, fontWeight: 700, color: "#006b96" }}>{savings}</div>
      <div style={{ display: "flex", fontSize: 34 }}>Estimated monthly savings</div>
    </div>,
    size,
  );
}
