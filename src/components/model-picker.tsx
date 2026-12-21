"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { providerSchema, type Provider } from "@/lib/validation/workload";
import { providerLabels } from "@/lib/workload-editor/draft";
import { findPricedModel, groupedModelOptions, moveActiveOption } from "@/lib/workload-editor/model-options";

type Props = {
  id: string;
  provider: Provider;
  value: string;
  modelInferred: boolean;
  error?: string;
  errorId: string;
  onChange: (id: string, customName?: string) => void;
};

export function ModelProviderPicker({ id, provider, providerInferred, onProviderChange }: {
  id: string;
  provider: Provider;
  providerInferred: boolean;
  onProviderChange: (provider: Provider) => void;
}) {
  return (
      <label className="we-field we-provider-field" htmlFor={id + "-provider"}>
        <span className="we-field-title">Model provider
          {providerInferred && <span className="we-inferred">Inferred · check this value</span>}
        </span>
        <select id={id + "-provider"} value={provider} onChange={(event) => {
          const next = providerSchema.parse(event.target.value);
          onProviderChange(next);
        }}>
          {providerSchema.options.map((item) => (
            <option key={item} value={item}>{item === "custom" ? "Other provider" : providerLabels[item]}</option>
          ))}
        </select>
      </label>
  );
}

export default function ModelPicker({
  id, provider, value, modelInferred, error, errorId, onChange,
}: Props) {
  const [search, setSearch] = useState<{ provider: Provider; text: string | null }>({ provider, text: null });
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const query = search.provider === provider && !value ? search.text : null;
  const { groups, matchCount, total } = groupedModelOptions(query ?? "", "", provider);
  const models = groups.flatMap((group) => group.models);
  const options = [
    ...models.map((model) => ({
      id: model.id,
      label: model.label + (model.availability ? " (" + model.availability + ")" : "") +
        (model.inputOnly ? " (" + model.inputOnly + ")" : ""),
    })),
    { id: "__custom__", label: "Enter a model not listed…" },
  ];
  const active = activeIndex >= 0 && activeIndex < options.length ? activeIndex : -1;
  const selectedLabel = value === "__custom__" ? "Custom model" : findPricedModel(value)?.label ?? "";
  const displayValue = query ?? selectedLabel;

  useEffect(() => {
    const list = listRef.current;
    const option = list?.children[active] as HTMLElement | undefined;
    if (!open || !list || !option) return;
    if (option.offsetTop < list.scrollTop) list.scrollTop = option.offsetTop;
    else if (option.offsetTop + option.offsetHeight > list.scrollTop + list.clientHeight) {
      list.scrollTop = option.offsetTop + option.offsetHeight - list.clientHeight;
    }
  }, [active, open]);

  function close() {
    setOpen(false);
    setActiveIndex(-1);
  }

  function selectOption(index: number) {
    const option = options[index];
    if (!option) return;
    inputRef.current?.focus();
    if (option.id !== value || query !== null) {
      onChange(option.id, option.id === "__custom__" ? query ?? undefined : undefined);
    }
    setSearch({ provider, text: null });
    close();
    requestAnimationFrame(() => inputRef.current?.select());
  }

  function handleKeys(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const direction = event.key === "ArrowDown" ? 1 : -1;
      setOpen(true);
      setActiveIndex((current) => moveActiveOption(open ? current : -1, direction, options.length));
    } else if (event.key === "Escape" && open) {
      event.preventDefault();
      event.stopPropagation();
      close();
    } else if (event.key === "Enter" && open) {
      event.preventDefault();
      if (active >= 0) selectOption(active);
    }
  }
  return (
    <>
      {provider !== "custom" && (
        <div className="we-field we-model-field" onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) close();
        }}>
          <label className="we-field-title" htmlFor={id}>
            Current model
            {modelInferred && <span className="we-inferred">Inferred · check this value</span>}
          </label>
          <div className="we-combo-control">
            <input ref={inputRef} id={id} type="text" role="combobox" autoComplete="off"
              aria-autocomplete="list" aria-expanded={open} aria-controls={id + "-listbox"}
              aria-activedescendant={open && active >= 0 ? id + "-option-" + active : undefined}
              aria-invalid={!!error} aria-describedby={id + "-hint" + (error ? " " + errorId : "")}
              value={displayValue} placeholder="Search or select a model" maxLength={128}
              onFocus={(event) => {
                setOpen(true);
                if (query === null) event.currentTarget.select();
              }}
              onClick={(event) => {
                setOpen(true);
                if (query === null) event.currentTarget.select();
              }}
              onKeyDown={handleKeys}
              onChange={(event) => {
                setSearch({ provider, text: event.target.value });
                setActiveIndex(-1);
                setOpen(true);
                if (listRef.current) listRef.current.scrollTop = 0;
                if (value) onChange("");
              }} />
            <button type="button" className="we-combo-toggle" tabIndex={-1}
              aria-label={open ? "Close model list" : "Open model list"} aria-expanded={open}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                const next = !open;
                inputRef.current?.focus();
                setOpen(next);
                setActiveIndex(-1);
              }}>
              <svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="m5 8 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <ul ref={listRef} id={id + "-listbox"} className="we-combo-list" role="listbox"
              aria-label={providerLabels[provider] + " models"} hidden={!open}>
              {options.map((option, index) => (
                <li key={option.id} role="presentation">
                  <button id={id + "-option-" + index} type="button" role="option" tabIndex={-1}
                    aria-selected={value === option.id} className={active === index ? "we-combo-active" : undefined}
                    onMouseDown={(event) => event.preventDefault()}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => selectOption(index)}>
                    {option.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <span className="we-field-help"><span className="we-picker-hint" id={id + "-hint"} role="status">
            {query ? (matchCount ? matchCount + " matching models. Select one to confirm." :
              "No matches. Choose the custom option to enter your own prices.") :
              "Type to search or open the list · " + total + " models"}
          </span>
          {error && <span className="we-error" id={errorId}>{error}</span>}
          {findPricedModel(value)?.inputOnly && <span className="we-collapsed-summary">
            Input-only {findPricedModel(value)?.inputOnly} model. Output tokens are set to zero.
          </span>}</span>
        </div>
      )}
    </>
  );
}
