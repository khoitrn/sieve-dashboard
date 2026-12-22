"use client";

import { useEffect, useState } from "react";
import "./dashboard.css";
import "./system.css";
import { AppHeader } from "@/components/AppHeader";
import { Markdown } from "@/lib/markdown";
import { SIEVE_OWNER, SIEVE_REPO, getSieveDoc, slugify, type MdSection } from "@/lib/sieve-system";

const PAGES: { title: string; path: string }[] = [
  { title: "Use the team", path: "docs/guides/team.md" },
  { title: "Supervised runs", path: "docs/guides/supervised-runs.md" },
  { title: "Skill library", path: "docs/guides/skills.md" },
  { title: "What works", path: "docs/reference/status.md" },
  { title: "Security model", path: "docs/design/runs-security.md" },
  { title: "Roadmap", path: "docs/roadmap.md" },
];

export function DocsView() {
  const [sections, setSections] = useState<(MdSection & { base: string })[] | null | "loading">("loading");

  useEffect(() => {
    let cancelled = false;
    Promise.all(PAGES.map((p) => getSieveDoc(p.path))).then((docs) => {
      if (cancelled) return;
      const found = PAGES.flatMap((p, i) =>
        docs[i] ? [{ title: p.title, slug: slugify(p.title), body: docs[i]!.replace(/^#\s+.*\n/, "").replace(/^\[All docs\].*$/m, ""), base: p.path }] : []
      );
      setSections(found.length ? found : null);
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
        <p className="skill-detail-empty">Couldn&rsquo;t read the docs from {SIEVE_OWNER}/{SIEVE_REPO}.</p>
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
