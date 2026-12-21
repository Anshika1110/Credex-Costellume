"use client";

import { useState } from "react";
import { otherModels } from "@/data/other-models";
import { providerSchema } from "@/lib/validation/workload";
import { providerLabels } from "@/lib/workload-editor/draft";

export default function ModelDirectory() {
  const [query, setQuery] = useState("");
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const matches = otherModels.filter((model) => {
    const text = `${providerLabels[model.provider]} ${model.label} ${model.id ?? ""} ${model.reason}`.toLowerCase();
    return terms.every((term) => text.includes(term));
  });

  return (
    <details className="we-card we-directory" onToggle={(event) => {
      if (!event.currentTarget.open) setQuery("");
    }}>
      <summary>Browse other model types <span>· {otherModels.length} listings</span></summary>
      <p>These listings use different billing units, require a quote or need specialised hosting. Their costs are not included in token estimates.</p>
      <label className="we-field">
        Search listings
        <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
      </label>
      <p role="status">{matches.length} matching listing(s)</p>
      <div className="we-directory-list">
        {providerSchema.options.map((provider) => {
          const models = matches.filter((model) => model.provider === provider);
          return models.length > 0 && (
            <section key={provider}>
              <h3>{providerLabels[provider]}</h3>
              <ul>{models.map((model) => (
                <li key={model.id ?? model.label}>
                  <a href={model.sourceUrl}>{model.label}</a>
                  {model.id && <code>{model.id}</code>}
                  <span>{model.reason}</span>
                </li>
              ))}</ul>
            </section>
          );
        })}
      </div>
    </details>
  );
}
