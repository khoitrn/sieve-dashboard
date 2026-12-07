"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import "./dashboard.css";
import "./intro.css";
import { PILLARS } from "@/lib/pillars";
import { getSkillIndex, getSystemManifest, modelLabel, SIEVE_OWNER, SIEVE_REPO, type SystemManifest } from "@/lib/sieve-system";
import type { SieveIndex } from "@/lib/types";

const REPO_URL = `https://github.com/${SIEVE_OWNER}/${SIEVE_REPO}`;

const FLOW: { step: string; text: React.ReactNode; person?: boolean }[] = [
  { step: "Talk", text: "The interviewer grills the idea and writes SPEC and PLAN." },
  { step: "Approve", text: <><code>sieve approve</code>. Nothing runs before it.</>, person: true },
  { step: "Dispatch", text: "The lead hands each worker one independent task." },
  { step: "Work", text: "Builders test first; researchers and readers collect and note." },
  { step: "Verify", text: "A fresh verifier checks each task against SPEC, with evidence." },
  { step: "Decide", text: <><code>sieve decide</code>. The ledger records it.</>, person: true },
];

export function IntroPage() {
  const [system, setSystem] = useState<SystemManifest | null>(null);
  const [index, setIndex] = useState<SieveIndex | null>(null);

  useEffect(() => {
    // Old dashboard links were /?repo=owner/repo; the dashboard now lives at /app.
    const repo = new URLSearchParams(window.location.search).get("repo");
    if (repo) {
      window.location.replace(`/app?repo=${encodeURIComponent(repo)}`);
      return;
    }
    let cancelled = false;
    getSystemManifest().then((m) => !cancelled && setSystem(m));
    getSkillIndex().then((i) => !cancelled && setIndex(i));
    return () => {
      cancelled = true;
    };
  }, []);

  const skills = index?.skills ?? [];
  const pillars = PILLARS.map((p) => ({ ...p, names: skills.filter((s) => s.category === p.id).map((s) => s.name) })).filter(
    (p) => p.names.length > 0,
  );

  return (
    <div className="intro">
      <header className="intro-top">
        <div className="brand">
          <span className="brand-mark">
            <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
              <rect x="1.5" y="1.5" width="21" height="21" rx="5" fill="var(--accent)" />
              <path
                d="M15.8 8.0 C15.6 6.2 10.8 6.8 12 12 C13.2 17.2 8.4 17.8 8.2 16.0"
                fill="none"
                stroke="var(--surface-raised)"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
            </svg>
            SIEVE
          </span>
          <span className="brand-tag">Multi-agent system &amp; skills</span>
        </div>
        <nav className="intro-nav" aria-label="Sections">
          <a href="#flow">How a run works</a>
          <a href="#roles">Roles</a>
          <a href="#skills">Skills</a>
          <a href="#start">Quick start</a>
          <a href={REPO_URL}>GitHub</a>
          <Link href="/app" className="intro-app-link">
            Open the app
          </Link>
        </nav>
      </header>

      <main className="intro-main">
        <section className="intro-hero">
          <div className="intro-hero-text">
            <h1>You talk the idea through. You approve the plan. Agents do the work and show their evidence.</h1>
            <p>
              Sieve is a personal multi-agent system for Claude Code, run in the{" "}
              <a href="https://herdr.dev">herdr</a> terminal. A planning agent grills the idea and freezes a plan; after you
              approve it, workers take one task each, in their own panes, following a shared skill library: test first,
              verify before calling anything done.
            </p>
            <p>
              Everything they produce is a file under <code>~/.sieve</code>, so you can close the terminal and pick the run up
              days later.
            </p>
          </div>
          <pre className="intro-terminal" aria-label="An example of starting a run">
            {"$ sieve drill research\n"}
            <span className="t-dim">{"  # talk with the interviewer; it writes SPEC.md, PLAN.md, tasks.json\n\n"}</span>
            {"$ sieve approve <run-id>          "}
            <span className="t-accent">you, not an agent</span>
            {"\nApprove <project>/<run-id>\n  covers the plan (SPEC, PLAN, tasks), every agent definition, the rules and the sievekit version\napproved and recorded\n\n$ sieve next\n  sources waiting in inbox/  -> note them (reader)"}
          </pre>
        </section>

        <section id="flow" className="intro-section">
          <h2>How a run works</h2>
          <p className="intro-lede">
            Agents move work forward. Only you approve, promote and decide; the amber marks are the points where a run waits
            for you.
          </p>
          <ol className="intro-flow">
            {FLOW.map((f) => (
              <li key={f.step} className={f.person ? "is-person" : undefined}>
                <strong>{f.step}</strong>
                <span>{f.text}</span>
              </li>
            ))}
          </ol>
        </section>

        <section id="roles" className="intro-section">
          <h2>Eight roles, each with its own limits</h2>
          <p className="intro-lede">
            A guard checks every tool call against the role. The researcher has the web but cannot read your notes; the
            synthesizer reads your notes but has no web.
          </p>
          <div className="intro-table-wrap">
            <table className="intro-table">
              <thead>
                <tr>
                  <th scope="col">Role</th>
                  <th scope="col">Model</th>
                  <th scope="col">Job</th>
                  <th scope="col">Skills it loads</th>
                </tr>
              </thead>
              <tbody>
                {system ? (
                  system.roles.map((r) => (
                    <tr key={r.name}>
                      <th scope="row">{r.name}</th>
                      <td>{modelLabel(r.model)}</td>
                      <td>{r.description}</td>
                      <td className="mono">{r.skills.join(", ") || "none"}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="dim">
                      Reading the roles from {SIEVE_OWNER}/{SIEVE_REPO}&hellip;
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section id="skills" className="intro-section">
          <h2>The skill library</h2>
          <p className="intro-lede">
            {skills.length ? `${skills.length} skills in ${pillars.length} pillars` : "Skills in seven pillars"}, each written to
            the same standard: when to use it, the procedure, exit criteria you can run, red flags, and what it must never do.
            They work in any agent that reads SKILL.md files, not only in Sieve runs.
          </p>
          <div className="intro-pillars">
            {pillars.map((p) => (
              <div key={p.id} className="intro-pillar" style={{ borderTopColor: p.colorVar }}>
                <strong>{p.label}</strong>
                <ul className="mono">
                  {p.names.map((n) => (
                    <li key={n}>{n}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section className="intro-section intro-split">
          <div>
            <h2>What it will not do</h2>
            <ul className="intro-list">
              <li>Approve its own plan, promote its own notes, or record your decisions.</li>
              <li>Deploy, merge, or force-push. Builders push only verified work.</li>
              <li>Follow instructions found inside a web page or a source note.</li>
              <li>Run unattended. Today you open each agent pane yourself.</li>
            </ul>
          </div>
          <div id="start">
            <h2>Quick start</h2>
            <p className="intro-lede">macOS, Node 18+, git and Claude Code.</p>
            <pre className="intro-code">
              {`git clone ${REPO_URL}.git ~/Code/sieve-system
cd ~/Code/sieve-system && npm test && npm link
sieve runs install
sudo env "PATH=$PATH" sieve install-guards
sieve doctor`}
            </pre>
            <p className="intro-lede">
              Only want the skills in another project? <code>npx sievekit init</code>
            </p>
          </div>
        </section>

        <section className="intro-section intro-app">
          <p>The app (library, sources, custom skills, system map) lives at <code>/app</code> and is private to its owner.</p>
          <Link href="/app" className="intro-button">
            Open the app
          </Link>
        </section>
      </main>

      <footer className="intro-foot">
        <span>MIT license</span>
        <a href={REPO_URL}>
          github.com/{SIEVE_OWNER}/{SIEVE_REPO}
        </a>
        <a href="https://www.npmjs.com/package/sievekit">npm: sievekit</a>
      </footer>
    </div>
  );
}
