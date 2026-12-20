import Link from "next/link";

export default function WorkspaceHeader() {
  return (
    <header className="we-header">
      <div className="we-header-inner">
        <Link className="we-brand" href="/" aria-label="Costellume home">
          <span className="we-brand-mark" aria-hidden="true">
            <svg viewBox="0 0 32 32" fill="none">
              <path d="M7 23V15M15 23V10M23 23V5" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
            </svg>
          </span>
          Costellume
        </Link>
        <nav className="we-header-nav" aria-label="Workspace navigation">
          <Link href="/#how-it-works">How it works</Link>
          <Link href="/optimizer">Optimizer</Link>
        </nav>
      </div>
    </header>
  );
}
