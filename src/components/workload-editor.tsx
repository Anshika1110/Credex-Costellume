"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  providerSchema,
  qualitySchema,
  taskSchema,
  type Provider,
  type Workload,
} from "@/lib/validation/workload";
import OptimizationResults from "@/components/optimization-results";
import PlainEnglishIntake from "@/components/plain-english-intake";
import SaveReport from "@/components/save-report";
import type { OptimisationReport } from "@/lib/cost-engine/optimizer";
import { estimateResponseSchema } from "@/lib/cost-engine/report-schema";
import {
  createDraft,
  nextDraftId,
  modelsForProvider,
  providerLabels,
  qualityLabels,
  restoreDrafts,
  taskLabels,
  validateDrafts,
  type WorkloadDraft,
  type DraftField,
} from "@/lib/workload-editor/draft";

const storageKey = "costellume.workloads.v1";
const numericFields = [
  { key: "requests", label: "Requests per month", max: undefined, step: "1" },
  { key: "inputTokens", label: "Average input tokens", max: undefined, step: "any" },
  { key: "outputTokens", label: "Average output tokens", max: undefined, step: "any" },
  { key: "repeatedPrefixPercent", label: "Repeated input prefix (%)", max: 100, step: "any" },
  { key: "batchPercent", label: "Requests that can wait 24 hours (%)", max: 100, step: "any" },
] as const;

export default function WorkloadEditor() {
  const [drafts, setDrafts] = useState<WorkloadDraft[]>(() => [createDraft("initial")]);
  const [loaded, setLoaded] = useState(false);
  const [storageUnavailable, setStorageUnavailable] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [review, setReview] = useState<{ report: OptimisationReport; workloads: Workload[] } | null>(null);
  const [previousDrafts, setPreviousDrafts] = useState<WorkloadDraft[] | null>(null);
  const [calculating, setCalculating] = useState(false);
  const calculation = useRef<AbortController | null>(null);
  const needsReview = drafts.some((draft) => draft.reviewed === false);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const saved = restoreDrafts(window.localStorage.getItem(storageKey));
        if (saved) setDrafts(saved);
      } catch {
        setStorageUnavailable(true);
      }
      setLoaded(true);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(drafts));
    } catch {
      queueMicrotask(() => setStorageUnavailable(true));
    }
  }, [drafts, loaded]);

  useEffect(() => () => calculation.current?.abort(), []);

  function invalidateEstimate() {
    calculation.current?.abort();
    calculation.current = null;
    setCalculating(false);
    setReview(null);
  }

  function updateDraft(id: string, patch: Partial<WorkloadDraft>) {
    invalidateEstimate();
    setDrafts((current) => current.map((draft) => {
      if (draft.id !== id) return draft;
      const changed = Object.keys(patch);
      return {
        ...draft,
        ...patch,
        ...(draft.inferredFields ? {
          inferredFields: patch.inferredFields ?? draft.inferredFields.filter((field) => !changed.includes(field)),
        } : {}),
        ...(draft.reviewed !== undefined ? { reviewed: false } : {}),
      };
    }));
    setErrors({});
    setReview(null);
  }

  function changeProvider(id: string, provider: Provider) {
    const draft = drafts.find((item) => item.id === id);
    updateDraft(id, {
      provider,
      model: modelsForProvider(provider)[0]?.id ?? "",
      ...(draft?.inferredFields ? {
        inferredFields: [...draft.inferredFields.filter((field) => field !== "provider" && field !== "model"), "model"],
      } : {}),
    });
  }

  function addDraft() {
    if (drafts.length >= 50) return;
    invalidateEstimate();
    const id = nextDraftId(drafts);
    setDrafts((current) => [...current, createDraft(id)]);
    setErrors({});
    setReview(null);
  }

  function removeDraft(id: string) {
    invalidateEstimate();
    setDrafts((current) => current.length > 1 ? current.filter((draft) => draft.id !== id) : current);
    setErrors({});
    setReview(null);
  }

  function applyExtracted(extracted: WorkloadDraft[]) {
    invalidateEstimate();
    setPreviousDrafts(drafts);
    setDrafts(extracted);
    setErrors({});
    setReview(null);
    requestAnimationFrame(() => document.getElementById("manual-workload-form")?.focus());
  }

  function confirmReview() {
    const result = validateDrafts(drafts);
    if (!result.success) {
      setErrors(result.errors);
      requestAnimationFrame(() => document.getElementById("workload-errors")?.focus());
      return;
    }
    setDrafts((current) => current.map((draft) => ({ ...draft, reviewed: true })));
    setErrors({});
  }

  function loadExample() {
    invalidateEstimate();
    setPreviousDrafts(drafts);
    const google = modelsForProvider("google").find((model) => model.size === "small");
    const example: WorkloadDraft[] = [{
      ...createDraft("example-chat"), requests: "40000", inputTokens: "1200",
      outputTokens: "250", repeatedPrefixPercent: "60", batchPercent: "0",
    }];
    if (google) example.push({
      ...createDraft("example-tagging"), provider: "google", model: google.id,
      requests: "200000", inputTokens: "400", outputTokens: "40",
      task: "classification-extraction", quality: "cheapest",
      repeatedPrefixPercent: "25", batchPercent: "100",
    });
    setDrafts(example);
    setErrors({});
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (calculating) return;
    if (needsReview) {
      setErrors({ form: "Review the extracted fields before calculating." });
      return;
    }
    const result = validateDrafts(drafts);
    if (!result.success) {
      setErrors(result.errors);
      setReview(null);
      requestAnimationFrame(() => document.getElementById("workload-errors")?.focus());
      return;
    }
    calculation.current?.abort();
    const controller = new AbortController();
    calculation.current = controller;
    const timeout = window.setTimeout(() => controller.abort(), 12000);
    setCalculating(true);
    setErrors({});
    setReview(null);
    try {
      const response = await fetch("/api/estimate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workloads: result.workloads }),
        signal: controller.signal,
      });
      const body: unknown = await response.json();
      if (calculation.current !== controller) return;
      if (!response.ok) {
        const message = typeof body === "object" && body !== null && "error" in body && typeof body.error === "string"
          ? body.error : "The estimate could not be calculated. Try again.";
        setErrors({ form: message });
        return;
      }
      const parsed = estimateResponseSchema.safeParse(body);
      if (!parsed.success) {
        setErrors({ form: "The estimate response could not be validated. Try again." });
        return;
      }
      setReview({ report: parsed.data.report, workloads: result.workloads });
      requestAnimationFrame(() => document.getElementById("workload-review")?.focus());
    } catch {
      if (calculation.current === controller) {
        setErrors({ form: "The estimate service is unavailable or timed out. Your inputs are preserved. Try again." });
      }
    } finally {
      window.clearTimeout(timeout);
      if (calculation.current === controller) {
        calculation.current = null;
        setCalculating(false);
        requestAnimationFrame(() => {
          if (document.getElementById("workload-errors")) document.getElementById("workload-errors")?.focus();
        });
      }
    }
  }

  function errorFor(index: number, field: string) {
    return errors[`${index}.${field}`];
  }

  function inferred(draft: WorkloadDraft, field: DraftField) {
    return draft.inferredFields?.includes(field)
      ? <span className="we-inferred">Inferred · check this value</span>
      : null;
  }

  function fieldError(index: number, field: string) {
    const error = errorFor(index, field);
    return error ? <span className="we-error" id={`error-${index}-${field}`}>{error}</span> : null;
  }

  return (
    <div className="we-editor">
      <div className="we-entry-layout">
        <div className="we-entry-main">
          <div className="we-entry-toolbar">
            <span>Workload input</span>
            <button type="button" className="we-secondary" onClick={loadExample}>Load example</button>
          </div>
          <PlainEnglishIntake onApply={applyExtracted} />
          {previousDrafts && (
            <button type="button" className="we-text-button" onClick={() => {
              invalidateEstimate();
              setDrafts(previousDrafts);
              setPreviousDrafts(null);
              setErrors({});
              setReview(null);
            }}>Restore previous form</button>
          )}
          <h2 id="manual-workload-form" tabIndex={-1}>Workload fields</h2>
          <p className="we-intro">Add a line for each distinct task or model. Use your average tokens per request.</p>
          {storageUnavailable && <p role="status" className="we-notice">Browser storage is unavailable. Your edits will last only while this page is open.</p>}
          <form onSubmit={handleSubmit} noValidate>
            {Object.keys(errors).length > 0 && (
              <div id="workload-errors" className="we-notice we-error" role="alert" tabIndex={-1}>
                <strong>Check the highlighted fields.</strong>
                {errors.form && <p>{errors.form}</p>}
                <ul>
                  {Object.entries(errors).filter(([key]) => key !== "form").map(([key, message]) => {
                    const [index, field] = key.split(".");
                    return <li key={key}>Workload {Number(index) + 1} · {message} <a href={`#${drafts[Number(index)]?.id}-${field}`}>Go to field</a></li>;
                  })}
                </ul>
              </div>
            )}
            {drafts.map((draft, index) => (
              <fieldset className="we-card" key={draft.id}>
                <legend>Workload {index + 1}</legend>
                <div className="we-card-actions">
                  <button type="button" className="we-text-button" disabled={drafts.length === 1} onClick={() => removeDraft(draft.id)} aria-label={`Remove workload ${index + 1}`}>Remove</button>
                </div>
                <div className="we-grid">
                  <label className="we-field" htmlFor={`${draft.id}-provider`}>
                    Provider
                    {inferred(draft, "provider")}
                    <select id={`${draft.id}-provider`} value={draft.provider} onChange={(event) => changeProvider(draft.id, providerSchema.parse(event.target.value))}>
                      {providerSchema.options.map((provider) => <option key={provider} value={provider}>{providerLabels[provider]}</option>)}
                    </select>
                  </label>
                  <label className="we-field" htmlFor={`${draft.id}-model`}>
                    Model
                    {inferred(draft, "model")}
                    <select id={`${draft.id}-model`} value={draft.model} onChange={(event) => updateDraft(draft.id, { model: event.target.value })} aria-invalid={!!errorFor(index, "model")} aria-describedby={errorFor(index, "model") ? `error-${index}-model` : undefined}>
                      {!modelsForProvider(draft.provider).some((model) => model.id === draft.model) && <option value={draft.model}>Select a model</option>}
                      {modelsForProvider(draft.provider).map((model) => <option key={model.id} value={model.id}>{model.label}</option>)}
                    </select>
                    {fieldError(index, "model")}
                  </label>
                  <label className="we-field" htmlFor={`${draft.id}-task`}>
                    Task type
                    {inferred(draft, "task")}
                    <select id={`${draft.id}-task`} value={draft.task} onChange={(event) => updateDraft(draft.id, { task: taskSchema.parse(event.target.value) })}>
                      {taskSchema.options.map((task) => <option key={task} value={task}>{taskLabels[task]}</option>)}
                    </select>
                  </label>
                  <label className="we-field" htmlFor={`${draft.id}-quality`}>
                    Quality requirement
                    {inferred(draft, "quality")}
                    <select id={`${draft.id}-quality`} value={draft.quality} onChange={(event) => updateDraft(draft.id, { quality: qualitySchema.parse(event.target.value) })}>
                      {qualitySchema.options.map((quality) => <option key={quality} value={quality}>{qualityLabels[quality]}</option>)}
                    </select>
                  </label>
                  {numericFields.map((field) => (
                    <label className="we-field" key={field.key} htmlFor={`${draft.id}-${field.key}`}>
                      {field.label}
                      {inferred(draft, field.key)}
                      <input
                        id={`${draft.id}-${field.key}`}
                        type="number"
                        min="0"
                        max={field.max}
                        step={field.step}
                        value={draft[field.key]}
                        onChange={(event) => updateDraft(draft.id, { [field.key]: event.target.value })}
                        aria-invalid={!!errorFor(index, field.key)}
                        aria-describedby={errorFor(index, field.key) ? `error-${index}-${field.key}` : undefined}
                      />
                      {fieldError(index, field.key)}
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
            {needsReview && (
              <div className="we-notice">
                <p>Review all extracted values, especially those marked inferred. Fill in any missing quantities.</p>
                <button type="button" className="we-secondary" onClick={confirmReview}>Confirm reviewed inputs</button>
              </div>
            )}
            <div className="we-actions">
              <button type="button" className="we-secondary" onClick={addDraft} disabled={drafts.length >= 50}>Add workload</button>
              <button type="submit" className="we-primary" disabled={needsReview || calculating}>
                {calculating ? "Calculating…" : "Calculate estimate"}
              </button>
            </div>
          </form>
        </div>
      <aside className="we-guide" aria-label="Workspace guide">
        <p className="we-guide-kicker">WORKSPACE GUIDE</p>
        <h2>From inputs to insights</h2>
        <ol>
          <li><strong>Describe</strong><span>Use plain English or enter each workload manually.</span></li>
          <li><strong>Review</strong><span>Check models, token counts and any inferred fields.</span></li>
          <li><strong>Compare</strong><span>Calculate savings and share a report when ready.</span></li>
        </ol>
        <div className="we-guide-note">
          <strong>How estimates work</strong>
          <p>Prices are in USD. Model quality, cache hits and commitment discounts are assumptions to validate.</p>
        </div>
      </aside>
      </div>
      {review && <>
        <OptimizationResults report={review.report} />
        <SaveReport workloads={review.workloads} monthlySavings={review.report.monthlySavings} />
      </>}
    </div>
  );
}
