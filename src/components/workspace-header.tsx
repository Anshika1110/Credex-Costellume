import Link from "next/link";
import "./site-header.css";

export default function WorkspaceHeader({ current = "report" }: { current?: "home" | "optimizer" | "report" }) {
  return (
    <header className="cs-header">
      <div className="cs-header-inner">
        <Link className="cs-brand" href="/" aria-label="Costellume home" aria-current={current === "home" ? "page" : undefined}>
          <span className="cs-brand-mark" aria-hidden="true">
            <svg viewBox="0 0 32 32" fill="none">
              <path d="M7 23V15M15 23V10M23 23V5" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
            </svg>
          </span>
          <span>Costellume</span>
        </Link>
        <nav className="cs-nav" aria-label="Main navigation">
          <Link className="cs-nav-how" href="/#how-it-works">How it works</Link>
          <Link className="cs-nav-action" href="/optimizer" aria-current={current === "optimizer" ? "page" : undefined}>
            {current === "optimizer" ? "Optimizer" : "Open optimizer"} <span aria-hidden="true">↗</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
