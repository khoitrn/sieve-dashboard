"use client";

import { useEffect, useState } from "react";
import "./dashboard.css";
import "./system.css";
import { AppHeader } from "@/components/AppHeader";
import { Markdown } from "@/lib/markdown";
import { SIEVE_OWNER, SIEVE_REPO, getSieveDoc, splitSections, slugify, type MdSection } from "@/lib/sieve-system";

const EXTRA: { title: string; path: string }[] = [
  { title: "Roadmap", path: "NEXT.md" },
  { title: "Security model", path: "docs/design/runs-security.md" },
];

export function DocsView() {
  const [sections, setSections] = useState<(MdSection & { base: string })[] | null | "loading">("loading");

  useEffect(() => {
    let cancelled = false;
    Promise.all([getSieveDoc("README.md"), ...EXTRA.map((e) => getSieveDoc(e.path))]).then(([readme, ...extras]) => {
      if (cancelled) return;
      if (!readme) return setSections(null);
      const main = splitSections(readme).sections.filter((s) => s.slug !== "contents").map((s) => ({ ...s, base: "README.md" }));
      const more = EXTRA.flatMap((e, i) =>
        extras[i] ? [{ title: e.title, slug: slugify(e.title), body: extras[i]!.replace(/^#\s+.*\n/, ""), base: e.path }] : []
      );
      setSections([...main, ...more]);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="app">
      <AppHeader active="docs" />
      {sections === "loading" ? (
        <p className="skill-detail-empty">Loading the docs from GitHub&hellip;</p>
      ) : sections === null ? (
        <p className="skill-detail-empty">Couldn&rsquo;t read README.md from {SIEVE_OWNER}/{SIEVE_REPO}.</p>
      ) : (
        <div className="docs-grid">
          <nav className="docs-toc" aria-label="Docs sections">
            {sections.map((s) => (
              <a key={s.slug} href={`#${s.slug}`}>{s.title}</a>
            ))}
            <a className="sys-source" href={`https://github.com/${SIEVE_OWNER}/${SIEVE_REPO}`} target="_blank" rel="noreferrer">
              Source on GitHub
            </a>
          </nav>
          <main className="docs-main">
            {sections.map((s) => (
              <section key={s.slug} id={s.slug} className="panel">
                <h2 className="docs-h">{s.title}</h2>
                <Markdown source={s.body} base={s.base} />
              </section>
            ))}
          </main>
        </div>
      )}
    </div>
  );
}
