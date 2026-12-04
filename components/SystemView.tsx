"use client";

import { useEffect, useMemo, useState } from "react";
import "./dashboard.css";
import "./system.css";
import { AppHeader } from "@/components/AppHeader";
import { SkillBody } from "@/components/SkillBody";
import { Markdown } from "@/lib/markdown";
import {
  SIEVE_OWNER,
  SIEVE_REPO,
  getSieveDoc,
  getSkillIndex,
  getSystemManifest,
  modelLabel,
  splitSections,
  type SystemManifest,
} from "@/lib/sieve-system";
import type { SieveIndex } from "@/lib/types";

/** Expandable row that loads one markdown file from the Sieve repo when opened. */
function DocToggle({ path }: { path: string }) {
  const [doc, setDoc] = useState<string | null | "loading">("loading");
  useEffect(() => {
    let cancelled = false;
    getSieveDoc(path).then((d) => !cancelled && setDoc(d));
    return () => {
      cancelled = true;
    };
  }, [path]);
  if (doc === "loading") return <p className="skill-detail-empty">Loading {path} from GitHub&hellip;</p>;
  if (doc === null) return <p className="skill-detail-empty">Couldn&rsquo;t fetch {path}.</p>;
  return (
    <div className="sys-doc">
      <Markdown source={doc.replace(/^#\s+[^\n]*\n+/, "")} base={path} />
      <a className="sys-source" href={`https://github.com/${SIEVE_OWNER}/${SIEVE_REPO}/blob/HEAD/${path}`} target="_blank" rel="noreferrer">
        {path} on GitHub
      </a>
    </div>
  );
}

export function SystemView() {
  const [manifest, setManifest] = useState<SystemManifest | null | "loading">("loading");
  const [index, setIndex] = useState<SieveIndex | null>(null);
  const [readme, setReadme] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([getSystemManifest(), getSkillIndex(), getSieveDoc("README.md")]).then(([m, idx, r]) => {
      if (cancelled) return;
      setManifest(m);
      setIndex(idx);
      setReadme(r);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const herdr = useMemo(() => (readme ? splitSections(readme).sections.find((s) => s.slug === "working-in-herdr") : undefined), [readme]);
  const intro = useMemo(() => (readme ? splitSections(readme).intro.replace(/^#\s+.*$/m, "") : ""), [readme]);
  const usedBy = useMemo(() => {
    const map = new Map<string, string[]>();
    if (manifest && manifest !== "loading") for (const r of manifest.roles) for (const s of r.skills) map.set(s, [...(map.get(s) ?? []), r.name]);
    return map;
  }, [manifest]);
  const toggle = (id: string) => setOpen(open === id ? null : id);

  return (
    <div className="app">
      <AppHeader active="system" />
      <main>
        {manifest === "loading" ? (
          <section className="panel"><p className="skill-detail-empty">Loading the Sieve system from GitHub&hellip;</p></section>
        ) : manifest === null ? (
          <section className="panel">
            <p className="skill-detail-empty">
              Couldn&rsquo;t read <code>sieve.system.json</code> from {SIEVE_OWNER}/{SIEVE_REPO}. The repo may be private, or older than the
              System tab.
            </p>
          </section>
        ) : (
          <>
            <section className="panel">
              <h2 className="panel-eyebrow">The multi-agent system <span className="count">&middot; sieve v{manifest.version}</span></h2>
              {intro && <Markdown source={intro} />}
            </section>

            {herdr && (
              <section className="panel">
                <h2 className="panel-eyebrow">Working in herdr</h2>
                <Markdown source={herdr.body} />
              </section>
            )}

            <section className="panel">
              <h2 className="panel-eyebrow">Roles <span className="count">&middot; {manifest.roles.length}</span></h2>
              <ul className="sys-rows">
                {manifest.roles.map((r) => (
                  <li key={r.name} className="sys-row">
                    <button type="button" className="sys-row-toggle" onClick={() => toggle(`role:${r.name}`)} aria-expanded={open === `role:${r.name}`}>
                      <span className="sys-name mono">{r.name}</span>
                      <span className="sys-model">{modelLabel(r.model)}</span>
                      <span className="sys-desc">{r.description}</span>
                      <span className={`row-chev${open === `role:${r.name}` ? " open" : ""}`}>&#9656;</span>
                    </button>
                    <div className="sys-meta">
                      {r.skills.map((s) => (
                        <button key={s} type="button" className="sys-chip skill" onClick={() => toggle(`skill:${s}`)}>
                          sieve:{s}
                        </button>
                      ))}
                      {r.tools.map((t) => (
                        <span key={t} className="sys-chip tool">{t}</span>
                      ))}
                    </div>
                    {open === `role:${r.name}` && <DocToggle path={r.file} />}
                  </li>
                ))}
              </ul>
            </section>

            <section className="panel">
              <h2 className="panel-eyebrow">Skill library <span className="count">&middot; {index?.skills.length ?? 0} skills, loaded into every agent as sieve:&lt;name&gt;</span></h2>
              <ul className="sys-rows">
                {(index?.skills ?? []).map((s) => (
                  <li key={s.name} className="sys-row" id={`skill-${s.name}`}>
                    <button type="button" className="sys-row-toggle" onClick={() => toggle(`skill:${s.name}`)} aria-expanded={open === `skill:${s.name}`}>
                      <span className="sys-name mono">{s.name}</span>
                      <span className="sys-model">{s.tier === "guardrail" ? "guardrail" : s.category}</span>
                      <span className="sys-desc">
                        {s.description}
                        {usedBy.get(s.name) && <span className="sys-used"> Used by: {usedBy.get(s.name)!.join(", ")}.</span>}
                      </span>
                      <span className={`row-chev${open === `skill:${s.name}` ? " open" : ""}`}>&#9656;</span>
                    </button>
                    {open === `skill:${s.name}` && <SkillBody owner={SIEVE_OWNER} repo={SIEVE_REPO} skill={s} />}
                  </li>
                ))}
              </ul>
            </section>

            <section className="panel">
              <h2 className="panel-eyebrow">Profiles <span className="count">&middot; the drill picks one, or mixes them</span></h2>
              <ul className="sys-rows">
                {manifest.profiles.map((p) => (
                  <li key={p.name} className="sys-row">
                    <button type="button" className="sys-row-toggle" onClick={() => toggle(`profile:${p.name}`)} aria-expanded={open === `profile:${p.name}`}>
                      <span className="sys-name mono">{p.name}</span>
                      <span className="sys-model">profile</span>
                      <span className="sys-desc">{p.summary}</span>
                      <span className={`row-chev${open === `profile:${p.name}` ? " open" : ""}`}>&#9656;</span>
                    </button>
                    {open === `profile:${p.name}` && <DocToggle path={p.file} />}
                  </li>
                ))}
              </ul>
            </section>

            <section className="panel">
              <h2 className="panel-eyebrow">The knowledge loop</h2>
              <DocToggle path={manifest.files.loop ?? "harness/LOOP.md"} />
            </section>
          </>
        )}
        <footer className="meta-footer">
          Read live from <a href={`https://github.com/${SIEVE_OWNER}/${SIEVE_REPO}`} target="_blank" rel="noreferrer">{SIEVE_OWNER}/{SIEVE_REPO}</a> on every load.
          Your own runs, notes and decisions stay on your machine and are never shown here.
        </footer>
      </main>
    </div>
  );
}
