import { levers, type Lever, type OptimisationReport } from "@/lib/cost-engine/optimizer";

const labels: Record<Lever, string> = {
  downgrade: "Model change",
  routing: "Routing",
  caching: "Prompt caching",
  batch: "Batch",
  committed: "Meterline commitment",
};

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 4,
});

export default function OptimizationResults({ report, publicView = false }: { report: OptimisationReport; publicView?: boolean }) {
  const savingsBeforeCommitment = report.monthlySavings - report.savings.committed;

  return (
    <section id="workload-review" className="we-review" tabIndex={-1} aria-labelledby="review-title">
      <h2 id="review-title">Cost estimate</h2>
      <p>Monthly estimates in USD. The baseline assumes standard, uncached pricing.</p>
      <div className="we-result-grid">
        <article><span>Current monthly cost</span><strong>{usd.format(report.currentCost)}</strong></article>
        <article><span>Optimised monthly cost</span><strong>{usd.format(report.optimisedCost)}</strong></article>
        <article><span>Annual savings</span><strong>{usd.format(report.annualSavings)}</strong></article>
      </div>
      <p className="we-result-highlight">
        Estimated monthly savings {usd.format(report.monthlySavings)}, including an assumed 20% Meterline discount.
      </p>
      {!publicView && report.monthlySavings > 1000 && (
        <p className="we-notice">
          <strong>Meterline opportunity</strong> — Committed capacity could add {usd.format(report.savings.committed)} in monthly savings.
          Ask about committed capacity in the report form below.
        </p>
      )}
      {!publicView && report.monthlySavings < 50 && (
        <p className="we-notice">
          Savings are under $50 per month. Your workload may already be cost-efficient.
          You can sign up for price-drop updates in the report form below.
        </p>
      )}
      <h3>Where the savings come from</h3>
      <p>Before the assumed commitment discount, estimated savings are {usd.format(savingsBeforeCommitment)} per month.</p>
      <ul className="we-levers">
        {levers.map((lever) => (
          <li key={lever}>
            <div><span>{labels[lever]}</span><strong>{usd.format(report.savings[lever])}</strong></div>
            <div className="we-track" aria-hidden="true">
              <span style={{ width: `${report.monthlySavings ? report.savings[lever] / report.monthlySavings * 100 : 0}%` }} />
            </div>
          </li>
        ))}
      </ul>
      <h3>Workload breakdown</h3>
      {report.lines.map((line, index) => (
        <article className="we-card" key={index}>
          <h4>Workload {index + 1}</h4>
          <p>{line.currentModel} · {usd.format(line.currentCost)} / month</p>
          <p><strong>Suggested model</strong> {line.recommendedModel}</p>
          <p>{line.reason}</p>
          {line.routedModel && <p>Assumed routing of 20% of easy requests to {line.routedModel}.</p>}
          <p>Estimated monthly cost with commitment {usd.format(line.optimisedCost)}</p>
          <p><strong>Monthly savings</strong> {usd.format(line.currentCost - line.optimisedCost)}</p>
          {line.options.length > 0 && (
            <>
              <h5>Top eligible models at standard rates</h5>
              <ol className="we-options">
                {line.options.map((option) => (
                  <li key={option.id}>
                    <strong>{option.label}</strong> · {option.tier} · {usd.format(option.monthlyCost)} / month
                    <br />{option.tradeOff} <a href={option.sourceUrl}>Pricing source</a>
                  </li>
                ))}
              </ol>
            </>
          )}
        </article>
      ))}
      <p className="we-intro">
        Estimates use task-tier heuristics. Test outputs on your own examples before switching.
        Cache hits, routing and commitment eligibility depend on your actual traffic and contracts.
      </p>
    </section>
  );
}
