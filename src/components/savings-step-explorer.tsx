"use client";

import { useId, useState } from "react";
import type { Savings } from "@/lib/cost-engine/optimizer";
import { calculateSavingsSteps } from "@/lib/cost-engine/savings-steps";
import { formatUsd } from "@/lib/format/currency";
import "./savings-step-explorer.css";

export default function SavingsStepExplorer({ currentCost, savings }: { currentCost: number; savings: Savings }) {
  const [selected, setSelected] = useState(0);
  const id = useId();
  const steps = calculateSavingsSteps(currentCost, savings);
  const step = steps[selected];

  return (
    <section className="se-explorer" aria-labelledby={`${id}-title`}>
      <p className="se-kicker">COST ANALYSIS</p>
      <h3 id={`${id}-title`}>Explore each savings step</h3>
      <p className="se-intro">Select a step to see how it changes the estimated monthly cost.</p>
      <div className="se-steps" role="group" aria-label="Choose a savings step">
        {steps.map((item, index) => (
          <button key={item.key} type="button" aria-pressed={index === selected} onClick={() => setSelected(index)}>
            <span className="se-number" aria-hidden="true">{index + 1}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </div>
      <div className="se-content" aria-live="polite" aria-atomic="true">
        <div className="se-values">
          <div><span>Before step</span><strong>{formatUsd(step.before)}</strong></div>
          <div className="se-saved"><span>Step savings</span><strong>{formatUsd(step.saved)}</strong></div>
          <div><span>After step</span><strong>{formatUsd(step.after)}</strong></div>
        </div>
        <div className="se-track-label"><span>Remaining monthly cost</span><strong>{formatUsd(step.after)}</strong></div>
        <div className="se-track" aria-hidden="true"><span style={{ width: `${step.remainingPercent}%` }} /></div>
        <p className="se-note">{step.saved === 0 ? "No savings are estimated for this step." : step.detail}</p>
      </div>
    </section>
  );
}
