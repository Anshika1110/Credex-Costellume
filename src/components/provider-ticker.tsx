"use client";

type ProviderItem = { name: string; count: number };

export default function ProviderTicker({ providers }: { providers: ProviderItem[] }) {
  return (
    <section className="cs-ticker" aria-label="Priced model providers">
      <div className="cs-ticker-heading">
        <span>MODEL COVERAGE</span>
      </div>
      <div className="cs-ticker-window">
        <div className="cs-ticker-track">
          {[false, true].map((duplicate) => (
            <div className="cs-ticker-group" key={String(duplicate)} aria-hidden={duplicate || undefined}>
              {providers.map((provider) => <span className="cs-ticker-item" key={provider.name}>
                <i aria-hidden="true" />{provider.name}<strong>{provider.count} models</strong>
              </span>)}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
