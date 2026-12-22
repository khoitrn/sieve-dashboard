import Link from "next/link";
import { SIEVE_OWNER, SIEVE_REPO } from "@/lib/sieve-system";

export const REPO_URL = `https://github.com/${SIEVE_OWNER}/${SIEVE_REPO}`;

function Mark() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="1.5" y="1.5" width="21" height="21" rx="5" fill="var(--accent)" />
      <path d="M15.8 8C15.6 6.2 10.8 6.8 12 12C13.2 17.2 8.4 17.8 8.2 16" fill="none" stroke="var(--bg)" strokeWidth="2.8" strokeLinecap="round" />
    </svg>
  );
}

export function SiteNav({ here }: { here?: "docs" }) {
  return (
    <nav className="site-nav">
      <Link className="brand" href="/">
        <Mark />
        Sieve
      </Link>
      <div className="links">
        <Link href="/#how">How it works</Link>
        <Link href="/#agents">Your agent</Link>
        <Link href="/#skills">Toolkit</Link>
        <Link href="/docs" className={here === "docs" ? "here" : undefined} aria-current={here === "docs" ? "page" : undefined}>
          Docs
        </Link>
        <a href={REPO_URL}>GitHub</a>
      </div>
      <Link className="btn" href="/app">
        Open the app
      </Link>
    </nav>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-foot">
      <span>MIT license</span>
      <a href={REPO_URL}>{REPO_URL.replace("https://", "")}</a>
      <a href={`${REPO_URL}/blob/main/docs/reference/status.md`}>What works</a>
      <Link href="/docs">Docs</Link>
    </footer>
  );
}
