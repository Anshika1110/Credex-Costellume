import type { Metadata } from "next";
import Link from "next/link";
import WorkloadEditor from "@/components/workload-editor";
import "./optimizer.css";

export const metadata: Metadata = {
  title: "Workload editor | Costellume",
  description: "Describe your LLM workloads for a Costellume cost analysis.",
};

export default function OptimizerPage() {
  return (
    <main className="we-page">
      <div className="we-container">
        <Link className="we-back" href="/">← Costellume home</Link>
        <p className="we-eyebrow">LLM COST OPTIMIZER</p>
        <h1>Describe your workload</h1>
        <WorkloadEditor />
      </div>
    </main>
  );
}
