"use client";

import { useState } from "react";
import { formatUsd } from "@/lib/format/currency";
import type { LandingExample } from "@/lib/preview/landing-examples";
import CostFlow from "@/components/cost-flow";

export default function LandingPreview({ examples }: { examples: LandingExample[] }) {
  const [selected, setSelected] = useState(examples[0].id);
  const example = examples.find((item) => item.id === selected) ?? examples[0];
  const percent = example.currentCost > 0
    ? Math.max(0, example.monthlySavings / example.currentCost * 100) : 0;

  return (
    <>
    <section className="cs-preview" aria-label="Interactive savings preview">
      <div className="cs-preview-top">
        <span className="cs-preview-status"><i aria-hidden="true" /> Example workspace</span>
        <span className="cs-preview-currency">USD / month</span>
      </div>
      <div className="cs-preview-content" key={example.id} aria-live="polite">
        <p className="cs-preview-caption">Potential monthly savings</p>
        <p className="cs-preview-value">{formatUsd(example.monthlySavings)}</p>
        <p className="cs-preview-description">{example.description}</p>
        <div className="cs-chart" aria-label="Monthly cost comparison">
          <div className="cs-chart-label"><span>Current</span><strong>{formatUsd(example.currentCost)}</strong></div>
          <div className="cs-chart-track" aria-hidden="true"><span className="cs-chart-current" /></div>
          <div className="cs-chart-label"><span>Optimised</span><strong>{formatUsd(example.optimisedCost)}</strong></div>
          <div className="cs-chart-track" aria-hidden="true">
            <span className="cs-chart-optimised" style={{ width: `${example.currentCost ? example.optimisedCost / example.currentCost * 100 : 0}%` }} />
          </div>
        </div>
        <div className="cs-preview-summary">
          <span><strong>{percent.toFixed(1)}%</strong> potential reduction</span>
          <span><strong>{formatUsd(example.annualSavings)}</strong> / year</span>
        </div>
      </div>
      <div className="cs-preview-switch" role="group" aria-label="Choose an example workload">
        {examples.map((item) => (
          <button type="button" key={item.id} aria-pressed={selected === item.id} onClick={() => setSelected(item.id)}>
            {item.label}
          </button>
        ))}
      </div>
      <p className="cs-preview-disclaimer">Illustrative workloads · estimates include an assumed commitment discount.</p>
    </section>
    <div className="cs-preview-flow">
      <CostFlow currentCost={example.currentCost} savings={example.savings} contextLabel={example.label} />
    </div>
    </>
  );
}
