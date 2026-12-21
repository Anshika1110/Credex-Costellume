"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  qualitySchema,
  taskSchema,
  type Provider,
  type Workload,
} from "@/lib/validation/workload";
import ModelPicker, { ModelProviderPicker } from "@/components/model-picker";
import ModelDirectory from "@/components/model-directory";
import { findPricedModel } from "@/lib/workload-editor/model-options";
import OptimizationResults from "@/components/optimization-results";
import PlainEnglishIntake from "@/components/plain-english-intake";
import SaveReport from "@/components/save-report";
import type { OptimisationReport } from "@/lib/cost-engine/optimizer";
import { estimateResponseSchema } from "@/lib/cost-engine/report-schema";
import {
  createDraft,
  nextDraftId,
  pickerProvider,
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

function GuideContent() {
  return (
    <>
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
    </>
  );
}

export default function WorkloadEditor() {
  const [drafts, setDrafts] = useState<WorkloadDraft[]>(() => [createDraft("initial")]);
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(() => new Set());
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
        if (saved) {
          setDrafts(saved);
          setCollapsedIds(new Set(saved.slice(1).map((draft) => draft.id)));
        }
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
    updateDraft(id, {
      provider, model: "", customProviderChoice: undefined, customProvider: "",
      customInputPrice: "", customOutputPrice: "",
    });
  }

  function changeModel(id: string, modelId: string, provider: Provider, customName = "") {
    if (!modelId) {
      updateDraft(id, {
        provider, model: "", customProviderChoice: undefined, customProvider: "",
        customInputPrice: "", customOutputPrice: "",
      });
      return;
    }
    if (modelId === "__custom__") {
      updateDraft(id, {
        provider: "custom", model: customName.trim().slice(0, 128),
        customProviderChoice: provider === "custom" ? undefined : provider,
        customProvider: provider === "custom" ? "" : providerLabels[provider],
        customInputPrice: "", customOutputPrice: "",
      });
      return;
    }
    const model = findPricedModel(modelId);
    if (model && model.provider === provider) updateDraft(id, {
      provider: model.provider, model: model.id,
      customProviderChoice: undefined, customProvider: "", customInputPrice: "", customOutputPrice: "",
      ...(model.inputOnly ? { outputTokens: "0" } : {}),
    });
  }

  function expandDraft(id: string) {
    setCollapsedIds((current) => {
      const next = new Set(current);
      next.delete(id);
      return next;
    });
  }

  function toggleDraft(id: string) {
    setCollapsedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function expandErrors(fieldErrors: Record<string, string>) {
    setCollapsedIds((current) => {
      const next = new Set(current);
      for (const key of Object.keys(fieldErrors)) {
        const index = Number(key.split(".")[0]);
        if (Number.isInteger(index) && drafts[index]) next.delete(drafts[index].id);
      }
      return next;
    });
  }

  function addDraft() {
    if (drafts.length >= 50) return;
    invalidateEstimate();
    const id = nextDraftId(drafts);
    expandDraft(id);
    setDrafts((current) => [...current, createDraft(id)]);
    requestAnimationFrame(() => document.getElementById(`${id}-model-provider`)?.focus());
    setErrors({});
    setReview(null);
  }

  function removeDraft(id: string) {
    invalidateEstimate();
    expandDraft(id);
    setDrafts((current) => current.length > 1 ? current.filter((draft) => draft.id !== id) : current);
    setErrors({});
    setReview(null);
  }

  function applyExtracted(extracted: WorkloadDraft[]) {
    invalidateEstimate();
    setPreviousDrafts(drafts);
    setDrafts(extracted);
    setCollapsedIds(new Set());
    setErrors({});
    setReview(null);
    requestAnimationFrame(() => document.getElementById("manual-workload-form")?.focus());
  }

  function confirmReview() {
    const result = validateDrafts(drafts);
    if (!result.success) {
      setErrors(result.errors);
      expandErrors(result.errors);
      requestAnimationFrame(() => document.getElementById("workload-errors")?.focus());
      return;
    }
    setDrafts((current) => current.map((draft) => ({ ...draft, reviewed: true })));
    setErrors({});
  }

  function loadExample() {
    invalidateEstimate();
    setPreviousDrafts(drafts);
    setDrafts([{
      ...createDraft("example-chat"), requests: "40000", inputTokens: "1200",
      outputTokens: "250", repeatedPrefixPercent: "60", batchPercent: "0",
    }]);
    setCollapsedIds(new Set());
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
      expandErrors(result.errors);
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
      <details className="we-mobile-guide we-card">
        <summary>Workspace guide</summary>
        <GuideContent />
      </details>
      <div className="we-entry-layout">
        <div className="we-entry-main">
          <div className="we-entry-toolbar">
            <span>Workload input</span>
            <button type="button" className="we-secondary" onClick={loadExample}>Load example</button>
          </div>
          <PlainEnglishIntake onApply={applyExtracted} />
          <ModelDirectory />
          {previousDrafts && (
            <button type="button" className="we-text-button" onClick={() => {
              invalidateEstimate();
              setDrafts(previousDrafts);
              setCollapsedIds(new Set(previousDrafts.slice(1).map((draft) => draft.id)));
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
                    const draftId = drafts[Number(index)]?.id;
                    const target = `${draftId}-${field === "model" && drafts[Number(index)]?.provider === "custom"
                      ? "customModel" : field === "provider" ? "model-provider" : field}`;
                    return <li key={key}>Workload {Number(index) + 1} · {message} <a href={`#${target}`} onClick={(event) => {
                      event.preventDefault();
                      if (draftId) expandDraft(draftId);
                      requestAnimationFrame(() => document.getElementById(target)?.focus());
                    }}>Go to field</a></li>;
                  })}
                </ul>
              </div>
            )}
            {drafts.map((draft, index) => (
              <fieldset className="we-card" key={draft.id}>
                <legend>Workload {index + 1}</legend>
                <div className="we-card-actions">
                  <button type="button" className="we-text-button" aria-expanded={!collapsedIds.has(draft.id)}
                    aria-controls={`${draft.id}-fields`} onClick={() => toggleDraft(draft.id)}>
                    {collapsedIds.has(draft.id) ? "Expand" : "Collapse"}
                  </button>
                  <button type="button" className="we-text-button" disabled={drafts.length === 1} onClick={() => removeDraft(draft.id)} aria-label={`Remove workload ${index + 1}`}>Remove</button>
                </div>
                {collapsedIds.has(draft.id) && <p className="we-collapsed-summary">
                    {draft.provider === "custom" ? draft.model || "Custom model" : findPricedModel(draft.model)?.label ?? "Select a model"} · {draft.requests || "—"} requests/month
                </p>}
                <div id={`${draft.id}-fields`} hidden={collapsedIds.has(draft.id)}>
                <div className="we-grid">
                  <ModelProviderPicker id={`${draft.id}-model`}
                    provider={pickerProvider(draft)}
                    providerInferred={!!draft.inferredFields?.includes("provider")}
                    onProviderChange={(provider) => changeProvider(draft.id, provider)} />
                  <label className="we-field we-task-field" htmlFor={`${draft.id}-task`}>
                    <span className="we-field-title">Task type{inferred(draft, "task")}</span>
                    <select id={`${draft.id}-task`} value={draft.task} onChange={(event) => updateDraft(draft.id, { task: taskSchema.parse(event.target.value) })}>
                      {taskSchema.options.map((task) => <option key={task} value={task}>{taskLabels[task]}</option>)}
                    </select>
                  </label>
                  <ModelPicker key={pickerProvider(draft)} id={`${draft.id}-model`}
                    provider={pickerProvider(draft)}
                    value={draft.provider === "custom" ? "__custom__" : findPricedModel(draft.model)?.provider === draft.provider ? draft.model : ""}
                    modelInferred={!!draft.inferredFields?.includes("model")}
                    error={draft.provider === "custom" ? undefined : errorFor(index, "model") || errorFor(index, "provider")}
                    errorId={`error-${index}-model`}
                    onChange={(modelId, customName) => changeModel(draft.id, modelId, pickerProvider(draft), customName)} />
                  <label className="we-field we-quality-field" htmlFor={`${draft.id}-quality`}>
                    <span className="we-field-title">Quality requirement{inferred(draft, "quality")}</span>
                    <select id={`${draft.id}-quality`} value={draft.quality} onChange={(event) => updateDraft(draft.id, { quality: qualitySchema.parse(event.target.value) })}>
                      {qualitySchema.options.map((quality) => <option key={quality} value={quality}>{qualityLabels[quality]}</option>)}
                    </select>
                  </label>
                  {draft.provider === "custom" && (
                    <div className="we-custom-model">
                      <p>Enter the model name and your standard USD prices per million tokens. These prices will appear in a shared report.</p>
                      {([
                        ["customProvider", "Provider name", "e.g. Cohere"],
                        ["customModel", "Model name or ID", "e.g. command-r"],
                        ["customInputPrice", "Input price / 1M tokens (USD)", "0.00"],
                        ["customOutputPrice", "Output price / 1M tokens (USD)", "0.00"],
                      ] as const).filter(([field]) => field !== "customProvider" || !draft.customProviderChoice).map(([field, label, placeholder]) => {
                        const key = field === "customModel" ? "model" : field;
                        return <label className="we-field" key={field} htmlFor={`${draft.id}-${field}`}>
                          {label}
                          <input id={`${draft.id}-${field}`} type={field.includes("Price") ? "number" : "text"}
                            min={field.includes("Price") ? 0 : undefined} step={field.includes("Price") ? "any" : undefined}
                            maxLength={field === "customModel" ? 128 : field === "customProvider" ? 80 : undefined}
                            placeholder={placeholder} value={field === "customModel" ? draft.model : draft[field] ?? ""}
                            onChange={(event) => updateDraft(draft.id, { [key]: event.target.value })}
                            aria-invalid={!!errorFor(index, key)}
                            aria-describedby={errorFor(index, key) ? `error-${index}-${key}` : undefined} />
                          {fieldError(index, key)}
                        </label>;
                      })}
                    </div>
                  )}
                  {numericFields.map((field) => (
                    <label className="we-field" key={field.key} htmlFor={`${draft.id}-${field.key}`}>
                      <span className="we-field-title">{field.label}{inferred(draft, field.key)}</span>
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
        <GuideContent />
      </aside>
      </div>
      {review && <>
        <OptimizationResults report={review.report} />
        <SaveReport workloads={review.workloads} monthlySavings={review.report.monthlySavings} />
      </>}
    </div>
  );
}
