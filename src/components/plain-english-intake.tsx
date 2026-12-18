"use client";

import { useState, type FormEvent } from "react";
import { MAX_DESCRIPTION_LENGTH } from "@/lib/intake/constants";
import { restoreDrafts, type WorkloadDraft } from "@/lib/workload-editor/draft";

export default function PlainEnglishIntake({ onApply }: { onApply: (drafts: WorkloadDraft[]) => void }) {
  const [description, setDescription] = useState("");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [extracted, setExtracted] = useState<WorkloadDraft[] | null>(null);

  async function extract(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!description.trim() || pending) return;
    setPending(true);
    setMessage("");
    setExtracted(null);
    try {
      const response = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description }),
        signal: AbortSignal.timeout(20000),
      });
      const body: unknown = await response.json();
      if (!response.ok) {
        const error = typeof body === "object" && body !== null && "error" in body && typeof body.error === "string"
          ? body.error
          : "AI intake is unavailable. Use the manual form.";
        setMessage(error);
        return;
      }
      const drafts = typeof body === "object" && body !== null && "drafts" in body
        ? restoreDrafts(JSON.stringify(body.drafts))
        : null;
      if (!drafts || drafts.some((draft) => draft.reviewed !== false)) {
        setMessage("The extracted fields could not be validated. Use the manual form.");
        return;
      }
      setExtracted(drafts);
      setMessage(`${drafts.length} workload line(s) extracted. Review them before calculating.`);
    } catch {
      setMessage("AI intake is unavailable or timed out. Use the manual form.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="we-intake we-card" aria-labelledby="intake-title">
      <h2 id="intake-title">Describe your workload in plain English</h2>
      <p>Optional. Your description is sent to OpenAI when you request extraction. Avoid secrets or personal data.</p>
      <form onSubmit={extract}>
        <label className="we-field" htmlFor="intake-description">
          Workload description
          <textarea
            id="intake-description"
            value={description}
            maxLength={MAX_DESCRIPTION_LENGTH}
            rows={4}
            disabled={pending}
            placeholder="For example, we handle 40,000 support chats a month and tag 200,000 tickets overnight."
            onChange={(event) => {
              setDescription(event.target.value);
              setExtracted(null);
              setMessage("");
            }}
          />
        </label>
        <button type="submit" className="we-secondary" disabled={pending || !description.trim()}>
          {pending ? "Extracting…" : "Extract fields"}
        </button>
      </form>
      {message && <p role="status" className="we-intake-message">{message}</p>}
      {extracted && (
        <button
          type="button"
          className="we-primary"
          onClick={() => {
            onApply(extracted);
            setExtracted(null);
            setDescription("");
            setMessage("Extracted fields were added. Review the highlighted values in the form below.");
          }}
        >
          Replace form with extracted fields
        </button>
      )}
    </section>
  );
}
