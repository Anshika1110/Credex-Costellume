import { levers, type Lever, type OptimisationReport } from "@/lib/cost-engine/optimizer";
import { formatUsd } from "@/lib/format/currency";
import SavingsStepExplorer from "@/components/savings-step-explorer";

const labels: Record<Lever, string> = {
  downgrade: "Model change",
  routing: "Routing",
  caching: "Prompt caching",
  batch: "Batch",
  committed: "Meterline commitment",
};


export default function OptimizationResults({ report, publicView = false }: { report: OptimisationReport; publicView?: boolean }) {
  const savingsBeforeCommitment = report.monthlySavings - report.savings.committed;
  const percent = report.currentCost > 0 ? Math.max(0, report.monthlySavings / report.currentCost * 100) : 0;

  return (
    <section id="workload-review" className="we-review" tabIndex={-1} aria-labelledby="review-title">
      <div className="we-review-heading">
        <div>
          <p className="we-guide-kicker">COST ANALYSIS</p>
          <h2 id="review-title">Your cost estimate</h2>
        </div>
        <span className="we-badge">{percent.toFixed(1)}% potential savings</span>
      </div>
      <p className="we-intro">Monthly estimates in USD. The baseline assumes standard, uncached pricing.</p>
      <div className="we-result-grid">
        <article><span>Current monthly cost</span><strong>{formatUsd(report.currentCost)}</strong></article>
        <article><span>Optimised monthly cost</span><strong>{formatUsd(report.optimisedCost)}</strong></article>
        <article className="we-result-savings"><span>Annual savings</span><strong>{formatUsd(report.annualSavings)}</strong></article>
      </div>
      <p className="we-result-highlight">
        Estimated monthly savings {formatUsd(report.monthlySavings)}, with a 20% commitment discount assumed where applicable.
      </p>
      <div className="we-flow-wrap"><SavingsStepExplorer currentCost={report.currentCost} savings={report.savings} /></div>
      {!publicView && report.monthlySavings > 1000 && (
        <p className="we-notice">
          <strong>Meterline opportunity</strong> — Committed capacity could add {formatUsd(report.savings.committed)} in monthly savings.
          Ask about committed capacity in the report form below.
        </p>
      )}
      {!publicView && report.monthlySavings < 50 && (
        <p className="we-notice">
          Savings are under $50 per month. Your workload may already be cost-efficient.
          You can register interest in price-drop updates in the report form below.
        </p>
      )}
      <div className="we-analysis-grid">
        <section className="we-panel" aria-labelledby="savings-title">
          <h3 id="savings-title">Savings breakdown</h3>
          <p>Before the assumed commitment discount, savings are {formatUsd(savingsBeforeCommitment)} per month.</p>
          <ul className="we-levers">
            {levers.map((lever) => (
              <li key={lever}>
                <div><span>{labels[lever]}</span><strong>{formatUsd(report.savings[lever])}</strong></div>
                <div className="we-track" aria-hidden="true">
                  <span style={{ width: `${report.monthlySavings ? report.savings[lever] / report.monthlySavings * 100 : 0}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </section>
        <section className="we-panel" aria-labelledby="lines-title">
          <h3 id="lines-title">Workload breakdown</h3>
          {report.lines.map((line, index) => (
            <article className="we-line" key={index}>
              <div className="we-line-heading">
                <h4>Workload {index + 1}</h4>
                <strong>{formatUsd(Math.max(0, line.currentCost - line.optimisedCost))} saved / mo</strong>
              </div>
              <p>{line.currentModel} · {formatUsd(line.currentCost)} / month</p>
              <p><strong>Suggested model</strong> {line.recommendedModel}</p>
              <p>{line.reason}</p>
              {line.routedModel && <p>Assumes 20% of traffic can be routed to {line.routedModel}.</p>}
              <p>Estimated monthly cost {formatUsd(line.optimisedCost)}</p>
              {line.options.length > 0 && (
                <>
                  <h5>Top eligible models at standard rates</h5>
                  <ol className="we-options">
                    {line.options.map((option) => (
                      <li key={option.id}>
                        <strong>{option.label}</strong> · {option.tier} · {formatUsd(option.monthlyCost)} / month
                        <br />{option.tradeOff} <a href={option.sourceUrl}>Pricing source</a>
                      </li>
                    ))}
                  </ol>
                </>
              )}
            </article>
          ))}
        </section>
      </div>
      <p className="we-intro">
        Estimates use task-tier heuristics. Test outputs on your own examples before switching.
        Cache hits, routing and commitment eligibility depend on your actual traffic and contracts.
      </p>
    </section>
  );
}
