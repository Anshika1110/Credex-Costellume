import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import OptimizationResults from "@/components/optimization-results";
import WorkspaceHeader from "@/components/workspace-header";
import { readPublicReport } from "@/lib/reports/read";
import { appOrigin } from "@/lib/reports/server";
import "@/app/optimizer/optimizer.css";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const result = await readPublicReport(slug);
  if (result.status !== "found") return { title: "Report unavailable | Costellume", robots: { index: false } };
  const savings = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 })
    .format(result.snapshot.estimate.monthlySavings);
  const title = savings + " estimated monthly savings | Costellume";
  const description = "Explore a shared LLM cost estimate and its model, caching and routing opportunities.";
  const origin = appOrigin(process.env);
  const url = origin ? origin + "/reports/" + slug : undefined;
  const image = url ? url + "/opengraph-image" : undefined;
  return {
    title, description, robots: { index: false, follow: false }, metadataBase: origin ? new URL(origin) : undefined,
    alternates: { canonical: url },
    openGraph: { title, description, type: "website", url, images: image ? [image] : undefined },
    twitter: { card: "summary_large_image", title, description, images: image ? [image] : undefined },
  };
}

async function ReportContent({ params }: Props) {
  const { slug } = await params;
  const result = await readPublicReport(slug);
  if (result.status === "missing") notFound();
  if (result.status !== "found") return <p role="status">This report is temporarily unavailable. Please try again later.</p>;
  return <>
    <p className="we-intro">A public snapshot of an estimated LLM workload. Prices and assumptions reflect the time it was saved.</p>
    <section aria-labelledby="volumes-title">
      <h2 id="volumes-title">Workload inputs</h2>
      {result.snapshot.workloads.map((line, index) => (
        <p key={index}>{line.model} · {line.task} · {line.requests.toLocaleString("en-US")} requests/month ·
          {" "}{line.inputTokens.toLocaleString("en-US")} input and {line.outputTokens.toLocaleString("en-US")} output tokens/request ·
          {" "}{line.repeatedPrefixPercent}% repeated · {line.batchPercent}% batch eligible</p>
      ))}
    </section>
    <OptimizationResults report={result.snapshot.estimate} publicView />
  </>;
}

export default function PublicReportPage(props: Props) {
  return <div className="we-page"><WorkspaceHeader /><main className="we-container">
    <div className="we-page-heading">
      <Link className="we-back" href="/optimizer">← Create your own estimate</Link>
      <p className="we-eyebrow">SHARED REPORT</p>
      <h1>LLM cost report</h1>
    </div>
    <Suspense fallback={<p role="status">Loading report…</p>}>
      <ReportContent {...props} />
    </Suspense>
  </main></div>;
}
