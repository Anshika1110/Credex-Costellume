import Link from "next/link";
import LandingPreview from "@/components/landing-preview";
import ProviderTicker from "@/components/provider-ticker";
import WorkspaceHeader from "@/components/workspace-header";
import { modelPricing } from "@/data/model-pricing";
import { formatUsd } from "@/lib/format/currency";
import { landingExamples } from "@/lib/preview/landing-examples";
import { catalogueProviderSchema } from "@/lib/validation/workload";
import { providerLabels } from "@/lib/workload-editor/draft";
import "./landing.css";

const steps = [
  {
    title: "Map your AI usage",
    text: "Enter your models and usage, or describe the work in plain English.",
    path: "M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-4 3v-3a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z M7 10h10M7 14h6",
  },
  {
    title: "Compare the options",
    text: "Review model alternatives and the savings from caching, routing and batch.",
    path: "M4 19h16M7 15v-4m5 4V5m5 10V8",
  },
  {
    title: "Share your findings",
    text: "Save a report with a private email and a shareable public link.",
    path: "M8 12l8-5m-8 5 8 5M8 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm14-7a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm0 14a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
  },
];

export default function Home() {
  const examples = landingExamples();
  const sample = examples[0];

  return (
    <div className="cs-page">
      <WorkspaceHeader current="home" />
      <main>
        <section className="cs-hero">
          <div className="cs-hero-copy">
            <p className="cs-eyebrow"><span aria-hidden="true" /> LLM COST OPTIMIZER</p>
            <h1>See where your <span className="cs-hero-emphasis">AI budget goes.</span></h1>
            <p className="cs-hero-description">
              Turn your API usage into a clear cost comparison. Explore cheaper models,
              caching and batch options for the work you already run.
            </p>
            <div className="cs-hero-actions">
              <Link className="cs-button cs-button-primary" href="/optimizer">
                Build a cost estimate <span aria-hidden="true">→</span>
              </Link>
              <a className="cs-button cs-button-secondary" href="#sample-report">Explore sample</a>
            </div>
            <p className="cs-hero-note"><span aria-hidden="true">✓</span> Compare models · Estimate savings</p>
            <ProviderTicker providers={catalogueProviderSchema.options.map((provider) => ({
              name: providerLabels[provider],
              count: modelPricing.filter((model) => model.provider === provider).length,
            }))} />
          </div>
          <LandingPreview examples={examples} />
        </section>

        <div className="cs-facts" aria-label="Costellume at a glance">
          <div><strong>{modelPricing.length}</strong><span>priced models</span></div>
          <div><strong>{new Set(modelPricing.map((model) => model.provider)).size}</strong><span>providers</span></div>
          <div><strong>0</strong><span>sign-ups to estimate</span></div>
        </div>

        <section className="cs-section" id="how-it-works">
          <div className="cs-section-heading">
            <div>
              <p className="cs-eyebrow">THE PROCESS</p>
              <h2>From workload to insight</h2>
            </div>
            <p>Three steps to a cost estimate you can inspect and share.</p>
          </div>
          <div className="cs-steps">
            {steps.map((step, index) => (
              <article className="cs-step" key={step.title}>
                <div className="cs-step-top">
                  <span className="cs-step-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                      <path d={step.path} />
                    </svg>
                  </span>
                  <span className="cs-step-number">0{index + 1}</span>
                </div>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="cs-section" id="sample-report">
          <div className="cs-sample">
            <div>
              <p className="cs-eyebrow">SAMPLE REPORT</p>
              <h2>A closer look at the numbers</h2>
              <p>For {sample.description.toLowerCase()}, the example compares the current bill with an optimised estimate.</p>
              <Link className="cs-button cs-button-primary" href="/optimizer">Estimate your workload <span aria-hidden="true">→</span></Link>
            </div>
            <div className="cs-sample-metrics">
              <div><span>Current monthly cost</span><strong>{formatUsd(sample.currentCost)}</strong></div>
              <div><span>Optimised monthly cost</span><strong>{formatUsd(sample.optimisedCost)}</strong></div>
              <div><span>Potential annual savings</span><strong>{formatUsd(sample.annualSavings)}</strong></div>
            </div>
          </div>
          <p className="cs-sample-note">Illustrative estimates use the catalogue and assume a 20% commitment discount. Validate model quality and your actual pricing before switching.</p>
        </section>
      </main>
      <footer className="cs-footer">
        <span>Costellume · LLM Cost Optimizer</span>
        <Link href="/optimizer">Open optimizer <span aria-hidden="true">→</span></Link>
      </footer>
    </div>
  );
}
