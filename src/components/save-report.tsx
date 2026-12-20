"use client";

import { useRef, useState, type FormEvent } from "react";
import type { Workload } from "@/lib/validation/workload";
import { spendBands, type LeadRequest } from "@/lib/reports/schema";

const bandLabels: Record<(typeof spendBands)[number], string> = {
  "under-100": "Under $100", "100-999": "$100–$999",
  "1000-9999": "$1,000–$9,999", "10000-plus": "$10,000 or more",
};

export default function SaveReport({ workloads, monthlySavings }: {
  workloads: Workload[]; monthlySavings: number;
}) {
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [band, setBand] = useState<LeadRequest["spendBand"]>();
  const [interest, setInterest] = useState<LeadRequest["interest"]>("report-only");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState<{ reportUrl: string; emailSent: boolean } | null>(null);
  const [copyMessage, setCopyMessage] = useState("");
  const linkInput = useRef<HTMLInputElement>(null);

  async function copyLink() {
    if (!saved) return;
    try {
      await navigator.clipboard.writeText(saved.reportUrl);
      setCopyMessage("Link copied.");
    } catch {
      linkInput.current?.focus();
      linkInput.current?.select();
      setCopyMessage("Link selected. Copy it using your keyboard.");
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/reports", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, company, role, spendBand: band, interest, publishConsent: consent, workloads }),
        signal: AbortSignal.timeout(20000),
      });
      const data: unknown = await response.json();
      if (!response.ok) {
        setError(typeof data === "object" && data !== null && "error" in data && typeof data.error === "string"
          ? data.error : "Report saving failed. Try again later.");
        return;
      }
      if (typeof data !== "object" || data === null || !("reportUrl" in data) ||
        typeof data.reportUrl !== "string" || !("emailSent" in data) || typeof data.emailSent !== "boolean") {
        setError("Saving could not be confirmed. Check your email before trying again.");
        return;
      }
      setSaved({ reportUrl: data.reportUrl, emailSent: data.emailSent });
    } catch {
      setError("Saving could not be confirmed. Check your email before trying again.");
    } finally {
      setBusy(false);
    }
  }

  if (saved) return (
    <section className="we-card we-save" aria-labelledby="saved-title">
      <h2 id="saved-title">Report saved</h2>
      <p role="status">{saved.emailSent ? "Your email was accepted for sending." :
        "Email delivery could not be confirmed. Keep this link to access your report."}</p>
      <div className="we-share-actions">
        <a className="we-secondary" href={saved.reportUrl}>Open public report</a>
        <button type="button" className="we-secondary" onClick={copyLink}>Copy link</button>
      </div>
      <label className="we-field">Shareable link
        <input ref={linkInput} readOnly value={saved.reportUrl} onFocus={(event) => event.target.select()} />
      </label>
      <p role="status" className="we-copy-status">{copyMessage}</p>
    </section>
  );

  return (
    <section className="we-card we-save" aria-labelledby="save-title">
      <h2 id="save-title">Save and share your report</h2>
      <p>Enter your email to receive a link. Anyone with the link can view the models, volumes and estimates.</p>
      <form onSubmit={submit}>
        <fieldset className="we-save-fields" disabled={busy}>
          <div className="we-grid">
            <label className="we-field">Email
              <input type="email" required maxLength={254} autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </label>
            <label className="we-field">Company (optional)
              <input maxLength={120} autoComplete="organization" value={company} onChange={(e) => setCompany(e.target.value)} />
            </label>
            <label className="we-field">Role (optional)
              <input maxLength={80} autoComplete="organization-title" value={role} onChange={(e) => setRole(e.target.value)} />
            </label>
            <label className="we-field">Monthly LLM spend (optional)
              <select value={band ?? ""} onChange={(e) => setBand(spendBands.find((item) => item === e.target.value))}>
                <option value="">Select a band</option>
                {spendBands.map((item) => <option key={item} value={item}>{bandLabels[item]}</option>)}
              </select>
            </label>
          </div>
          {monthlySavings > 1000 && (
            <label className="we-check"><input type="checkbox" checked={interest === "call"}
              onChange={(e) => setInterest(e.target.checked ? "call" : "report-only")} />
              Ask Meterline to contact me about committed capacity
            </label>
          )}
          {monthlySavings < 50 && (
            <label className="we-check"><input type="checkbox" checked={interest === "price-alert"}
              onChange={(e) => setInterest(e.target.checked ? "price-alert" : "report-only")} />
              Sign up for price-drop updates for this stack
            </label>
          )}
          <label className="we-check"><input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} />
            I agree to publish this report at a shareable link. My email and company will stay private.
          </label>
          {error && <p className="we-error" role="alert">{error}</p>}
          <button className="we-primary" disabled={busy} type="submit">{busy ? "Saving…" : "Save and email report"}</button>
        </fieldset>
      </form>
    </section>
  );
}
