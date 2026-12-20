import type { Metadata } from "next";
import WorkloadEditor from "@/components/workload-editor";
import WorkspaceHeader from "@/components/workspace-header";
import "./optimizer.css";

export const metadata: Metadata = {
  title: "Workload editor | Costellume",
  description: "Describe your LLM workloads for a Costellume cost analysis.",
};

export default function OptimizerPage() {
  return (
    <div className="we-page">
      <WorkspaceHeader />
      <main className="we-container">
        <div className="we-page-heading">
          <p className="we-eyebrow">LLM COST WORKSPACE</p>
          <h1>Describe your workload</h1>
          <p>Turn your request volumes and token usage into an actionable cost comparison.</p>
        </div>
        <WorkloadEditor />
      </main>
    </div>
  );
}
