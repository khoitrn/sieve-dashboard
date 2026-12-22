"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import "./site.css";
import { PILLARS } from "@/lib/pillars";
import { groupByPillar, roleJob, toolAccess, type ToolAccess } from "@/lib/intro-data";
import { getSkillIndex, getSystemManifest, modelLabel, type SystemManifest } from "@/lib/sieve-system";
import type { SieveIndex } from "@/lib/types";
import { REPO_URL, SiteFooter, SiteNav } from "./SiteChrome";
import { SieveCanvas } from "./SieveCanvas";

const AGENTS: [string, string][] = [
  ["Claude Code", "CLAUDE.md, plugin skills, supervised runs"],
  ["Codex", "AGENTS.md, .agents/skills/"],
  ["Devin", "AGENTS.md, .agents/skills/"],
  ["Cursor", ".cursor/rules/sieve.mdc"],
  ["GitHub Copilot", ".github/copilot-instructions.md"],
  ["Gemini CLI", "GEMINI.md"],
  ["Windsurf", ".windsurfrules"],
];
const COLS: [keyof ToolAccess, string][] = [
  ["read", "Read"],
  ["write", "Write"],
  ["edit", "Edit"],
  ["shell", "Shell"],
  ["web", "Web"],
];
const VS: [string, string, React.ReactNode][] = [
  ["Starts from", "Your first prompt", "An interview that ends in a signed plan"],
  ["Calls it done", "The agent, when it thinks so", "A checker, then you"],
  ["Proof", "“Should work now”", "Tests and output, checked by someone who did not do the work"],
  ["Your corrections", "A note in the prompt, forgotten next session", "Turned into a lint rule, type or test where one can decide it"],
  ["Next week", "Context is gone", <>Jobs, notes and runs are files; read where you stopped</>],
];
const WONT = [
  "Approve its own plan or record your decisions",
  "Deploy or force-push",
  "Follow instructions found inside a web page or source",
  "Run unattended",
];
const TEAM = `cd your-project
npx github:khoitrn/sieve team   # adds the team, keeps your files
node team/board.mjs             # see open jobs`;
const COMMANDS = `git clone ${REPO_URL}.git ~/Code/sieve-system
cd ~/Code/sieve-system && npm test && npm link
sieve runs install
sudo env "PATH=$PATH" sieve install-guards
sieve drill`;

export function IntroPage() {
  // undefined while loading, null if GitHub could not be reached
  const [system, setSystem] = useState<SystemManifest | null | undefined>(undefined);
  const [index, setIndex] = useState<SieveIndex | null | undefined>(undefined);
  const [sel, setSel] = useState(0);
  const [copied, setCopied] = useState(false);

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

  const roles = system?.roles ?? [];
  const role = roles[sel];
  const skills = index?.skills ?? [];
  const pillars = groupByPillar(skills, PILLARS);
  const colorOf = (name: string) => PILLARS.find((p) => p.id === skills.find((s) => s.name === name)?.category)?.colorVar ?? "var(--line-strong)";

  const copy = () => {
    navigator.clipboard?.writeText(TEAM);
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };

  return (
    <div className="site">
      <SiteNav />

      <header className="hero">
        <div>
          <h1>Your AI says &ldquo;done&rdquo;. Sieve asks who checked.</h1>
          <p className="lede">
            A small team for your coding agent: the fewest roles that can finish the job, and a board that will not close a job nobody
            checked. Plain files for any AI tool; a sandbox and your sign-off for Claude Code runs. Alpha, and you start each agent yourself.
          </p>
          <div className="cta">
            <Link className="btn solid" href="/docs">
              Read the docs
            </Link>
            <a className="btn" href="#start">
              Quick start
            </a>
          </div>
          <div className="byoa">
            <p>Bring your own agent</p>
            <div className="agents">
              {AGENTS.map(([a]) => (
                <span key={a}>{a}</span>
              ))}
            </div>
          </div>
        </div>
        <SieveCanvas />
      </header>

      <section id="how">
        <h2>Three layers, one discipline.</h2>
        <p className="sub">
          Most agent tools start coding at the first prompt. Sieve treats agents like new hires: a brief first, a clear job, and review before
          anything counts.
        </p>
        <div className="layers">
          <div className="layer">
            <svg viewBox="0 0 300 130" preserveAspectRatio="xMinYMid meet" aria-hidden="true">
              <g fill="var(--surface)" stroke="var(--line-strong)">
                <rect x="4" y="14" width="120" height="26" rx="13" />
                <rect x="34" y="50" width="100" height="26" rx="13" />
                <rect x="4" y="86" width="110" height="26" rx="13" />
              </g>
              <path d="M150 63h40" stroke="var(--accent)" strokeWidth="2" />
              <path d="M184 57l8 6-8 6" fill="none" stroke="var(--accent)" strokeWidth="2" />
              <rect x="204" y="10" width="90" height="110" rx="4" fill="var(--surface)" stroke="var(--line-strong)" />
              <path d="M230 36h50M230 58h50M230 80h38M230 102h44" stroke="var(--ink-faint-text)" strokeWidth="2" />
              <path d="M214 34l4 4 6-8M214 56l4 4 6-8M214 78l4 4 6-8" fill="none" stroke="var(--accent)" strokeWidth="2" />
              <rect x="214" y="96" width="10" height="10" rx="2" fill="none" stroke="var(--line-strong)" />
            </svg>
            <span className="tag">Inception layer</span>
            <h3>Talk it through, then freeze the plan.</h3>
            <p>
              An interviewer grills the idea and writes SPEC and PLAN. Every promise in the plan gets a check in code, not a rule in prose.
              Nothing runs until you approve.
            </p>
          </div>
          <div className="layer">
            <svg viewBox="0 0 300 130" preserveAspectRatio="xMinYMid meet" aria-hidden="true">
              <path d="M10 65H290" stroke="var(--line-strong)" strokeWidth="3" />
              <path d="M50 65C80 65 80 25 110 25H200C230 25 230 65 260 65" fill="none" stroke="var(--cat-testing)" strokeWidth="3" />
              <path d="M50 65C80 65 80 105 110 105H200C230 105 230 65 260 65" fill="none" stroke="var(--cat-research)" strokeWidth="3" />
              <g fill="var(--bg)" stroke="var(--ink)" strokeWidth="2.5">
                <circle cx="50" cy="65" r="7" />
                <circle cx="155" cy="25" r="7" />
                <circle cx="155" cy="105" r="7" />
                <circle cx="155" cy="65" r="7" />
              </g>
              <rect x="252" y="57" width="16" height="16" rx="3" fill="var(--accent)" />
            </svg>
            <span className="tag">Coding like an employee</span>
            <h3>One task, one branch, one reviewer.</h3>
            <p>A builder works test first. A separate verifier checks the evidence, and you decide what gets merged.</p>
          </div>
          <div className="layer">
            <svg viewBox="0 0 300 130" preserveAspectRatio="xMinYMid meet" aria-hidden="true">
              {PILLARS.map((p, i) =>
                Array.from({ length: Math.max(1, pillars.find((g) => g.id === p.id)?.names.length ?? 1) }, (_, j) => (
                  <rect key={`${p.id}${j}`} x={6 + i * 42} y={116 - j * 26 - 22} width="34" height="20" rx="3" fill={p.colorVar} opacity={0.55 + 0.15 * (j % 3)} />
                )),
              )}
              <path d="M2 118H298" stroke="var(--line-strong)" strokeWidth="2" />
            </svg>
            <span className="tag">Toolkit</span>
            <h3>Skills, a CLI and a guard.</h3>
            <p>
              {skills.length || "A library of"} skills any agent can load, a <code>sieve</code> command for runs, and a guard that checks every
              tool call.
            </p>
          </div>
        </div>
        <div className="vs scroll">
          <table>
            <thead>
              <tr>
                <th />
                <th>A plain agent session</th>
                <th className="us">Sieve</th>
              </tr>
            </thead>
            <tbody>
              {VS.map(([k, them, us]) => (
                <tr key={k}>
                  <td>{k}</td>
                  <td className="them">{them}</td>
                  <td className="us">{us}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section id="agents">
        <div className="byo">
          <div>
            <h2>Bring your own agent.</h2>
            <p className="sub">
              The protocol and skills are plain files. <code>sieve bridge</code> writes the one each agent reads. Supervised runs with the guard
              run on Claude Code today.
            </p>
            <div className="repo">
              <b>your-repo/</b>
              <br />
              &nbsp; AGENTS.md <span>protocol</span>
              <br />
              &nbsp; .agents/skills/ <span>{skills.length ? `${skills.length} skills` : "skills"}</span>
              <br />
              &nbsp; CLAUDE.md, GEMINI.md <span>pointers</span>
            </div>
          </div>
          <div className="tiles">
            {AGENTS.map(([a, f]) => (
              <div className="tile" key={a}>
                <b>{a}</b>
                <code>{f}</code>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="team">
        <h2>Who does what.</h2>
        <p className="sub">Every agent has a job, a model and only the tools that job needs. Pick one to see its skills.</p>
        {system === undefined && <p className="note">Loading the team from the Sieve repo.</p>}
        {system === null && (
          <p className="note">
            Could not reach GitHub to load the team. It is listed in <a href={`${REPO_URL}/tree/main/harness/agents`}>harness/agents</a>.
          </p>
        )}
        {roles.length > 0 && (
          <div className="roles">
            <div className="scroll">
              <table>
                <thead>
                  <tr>
                    <th>Agent</th>
                    <th className="hide-s">Model</th>
                    {COLS.map(([, h]) => (
                      <th key={h}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {roles.map((r, i) => {
                    const acc = toolAccess(r.tools);
                    return (
                      <tr
                        key={r.name}
                        tabIndex={0}
                        className={i === sel ? "sel" : undefined}
                        aria-selected={i === sel}
                        onClick={() => setSel(i)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setSel(i);
                          }
                        }}
                      >
                        <td>
                          <b style={{ fontWeight: 500 }}>{r.name}</b>
                        </td>
                        <td className="hide-s">
                          <span className="m">{modelLabel(r.model)}</span>
                        </td>
                        {COLS.map(([k, h]) => (
                          <td key={k}>{acc[k] ? <span className="dot" title={`${h}: allowed`} /> : <span className="no" title={`${h}: blocked`} />}</td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {role && (
              <aside className="side" aria-live="polite">
                <h3>{role.name}</h3>
                <p>{roleJob(role.name, role.description)}</p>
                <div className="chips">
                  {role.skills.map((s) => (
                    <span className="chip" key={s}>
                      <i style={{ background: colorOf(s) }} />
                      {s}
                    </span>
                  ))}
                </div>
              </aside>
            )}
          </div>
        )}
      </section>

      <section id="skills">
        <div className="lib-head">
          <div className="big">{skills.length || "…"}</div>
          <div>
            <h2>skills, one standard.</h2>
            <p className="sub" style={{ margin: 0 }}>
              When to use it, the steps, how to check it, and what it must never do.
            </p>
          </div>
        </div>
        {index === null && (
          <p className="note">
            Could not reach GitHub to load the skills. They are in <a href={`${REPO_URL}/tree/main/skills`}>skills/</a>.
          </p>
        )}
        <div className="pillars">
          {pillars.map((p) => (
            <div className="pillar" key={p.id}>
              <h3>
                <i style={{ background: p.colorVar }} />
                {p.label}
                <span>{p.names.length}</span>
              </h3>
              <ul>
                {p.names.map((s) => (
                  <li key={s} className={role?.skills.includes(s) ? "hit" : undefined}>
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section id="start">
        <div className="start">
          <div>
            <h2>Run it.</h2>
            <p className="sub">The team needs Node 18+. Supervised runs need macOS and Claude Code.</p>
            <div className="term">
              <div className="term-bar">
                <span>zsh</span>
                <button className="btn" style={{ minHeight: 32 }} onClick={copy}>
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>
              <pre>
                {TEAM}
                {"\n\n"}
                <b># supervised runs (Claude Code, macOS):</b>
                {"\n"}
                {COMMANDS}
                {"\n"}
                <b># or only the skills, in any project:</b>
                {"\n"}npx github:khoitrn/sieve init
              </pre>
            </div>
          </div>
          <div>
            <h2>What it won&apos;t do.</h2>
            <p className="sub">Limits for agents in supervised runs.</p>
            <ul className="wont">
              {WONT.map((w) => (
                <li key={w}>
                  <svg viewBox="0 0 14 14" aria-hidden="true">
                    <rect x="1" y="1" width="12" height="12" rx="2" fill="none" stroke="var(--accent)" strokeWidth="2" />
                    <path d="M4.5 4.5l5 5M9.5 4.5l-5 5" stroke="var(--accent)" strokeWidth="2" />
                  </svg>
                  {w}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section>
        <div className="final">
          <h2>Start with the docs.</h2>
          <p className="sub">
            Sieve is alpha. <a href={`${REPO_URL}/blob/main/docs/reference/status.md`}>See what is and isn&apos;t tested</a>.
          </p>
          <div className="cta">
            <Link className="btn solid" href="/docs">
              Read the docs
            </Link>
            <Link className="btn" href="/app">
              Open the app
            </Link>
          </div>
        </div>
      </section>
      <SiteFooter />
    </div>
  );
}
