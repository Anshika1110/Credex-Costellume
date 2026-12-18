import { calculateMonthlyCost } from "@/lib/cost-engine/monthly-cost";
import "./landing.css";
import Link from "next/link";

const current = calculateMonthlyCost({
  requests: 100_000,
  inputTokens: 1_000,
  outputTokens: 500,
  inputPricePerMillion: 2,
  outputPricePerMillion: 8,
});

const optimized = calculateMonthlyCost({
  requests: 100_000,
  inputTokens: 1_000,
  outputTokens: 500,
  inputPricePerMillion: 0.8,
  outputPricePerMillion: 3.2,
});

const savings = current - optimized;

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export default function Home() {
  return (
    <div className="cw-page">
      <header className="cw-header">
        <Link className="cw-brand" href="/" aria-label="Costellume home">
          <span className="cw-logo" aria-hidden="true">
            <svg viewBox="0 0 32 32" fill="none">
              <path
                d="M7 23V15M15 23V10M23 23V5"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </svg>
          </span>
          Costellume
       </Link>

        <nav className="cw-nav" aria-label="Main navigation">
          <a href="#how-it-works">How it works</a>
          <a className="cw-nav-link" href="#sample-report">
            Sample report
          </a>
        </nav>
      </header>

      <main>
        <section className="cw-hero">
          <div className="cw-hero-copy">
            <p className="cw-eyebrow">LLM COST OPTIMIZER</p>
            <h1>See where your AI budget goes.</h1>
            <p className="cw-description">
              Understand your LLM API spending and explore ways to
              reduce costs while protecting the quality your workload needs.
            </p>

            <div className="cw-actions">
              <Link className="cw-primary" href="/optimizer">
                Build a cost estimate <span aria-hidden="true">→</span>
              </Link>
              <a className="cw-secondary" href="#sample-report">
                Sample report
              </a>
            </div>

            <p className="cw-note">Free to explore · No account needed</p>
          </div>

          <aside className="cw-preview" aria-label="Illustrative cost preview">
            <p className="cw-preview-label">EXAMPLE SAVINGS</p>
            <p className="cw-savings">{usd.format(savings)}</p>
            <p className="cw-muted">Potential monthly savings</p>

            <div className="cw-bar-group">
              <div className="cw-bar-label">
                <span>Current cost</span>
                <strong>{usd.format(current)}</strong>
              </div>
              <div className="cw-track">
                <div className="cw-bar cw-current" />
              </div>

              <div className="cw-bar-label">
                <span>Alternative cost</span>
                <strong>{usd.format(optimized)}</strong>
              </div>
              <div className="cw-track">
                <div
                  className="cw-bar cw-optimized"
                  style={{ width: `${(optimized / current) * 100}%` }}
                />
              </div>
            </div>

            <p className="cw-preview-foot">
              Illustrative prices and workload
            </p>
          </aside>
        </section>

        <section className="cw-section" id="how-it-works">
          <p className="cw-eyebrow">THE PROCESS</p>
          <h2>How Costellume works</h2>

          <div className="cw-steps">
            <article>
              <span>01</span>
              <h3>Describe your workload</h3>
              <p>Enter your models, request volumes and token usage.</p>
            </article>
            <article>
              <span>02</span>
              <h3>Compare costs</h3>
              <p>Explore model alternatives and pricing options.</p>
            </article>
            <article>
              <span>03</span>
              <h3>Review savings</h3>
              <p>See estimated monthly and annual savings.</p>
            </article>
          </div>
        </section>

        <section className="cw-section cw-report" id="sample-report">
          <p className="cw-eyebrow">SAMPLE REPORT</p>
          <h2>Example cost comparison</h2>
          <p>
            This example uses 100,000 monthly requests with 1,000 input
            tokens and 500 output tokens each. Prices are hypothetical.
          </p>

          <div className="cw-metrics">
            <article>
              <span>Current monthly cost</span>
              <strong>{usd.format(current)}</strong>
            </article>
            <article>
              <span>Alternative monthly cost</span>
              <strong>{usd.format(optimized)}</strong>
            </article>
            <article>
              <span>Annual savings</span>
              <strong className="cw-green">{usd.format(savings * 12)}</strong>
            </article>
          </div>

          <p className="cw-note">
            A cheaper model needs quality evaluation before production use.
          </p>
        </section>
      </main>

      <footer className="cw-footer">Costellume · LLM Cost Optimizer</footer>
    </div>
  );
}