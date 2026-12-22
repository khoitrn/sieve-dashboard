"use client";

import { useEffect, useRef, useState } from "react";
import "./site.css";
import { filterDocs } from "@/lib/intro-data";
import { REPO_URL, SiteFooter, SiteNav } from "./SiteChrome";

const blob = (path: string) => `${REPO_URL}/blob/main/${path}`;

const CONCEPTS = [
  { color: "var(--cat-planning)", title: "Use the team", text: "The roles, the job board and handoffs, in any AI tool.", href: blob("docs/guides/team.md") },
  { color: "var(--accent)", title: "Supervised runs", text: "Sandbox, guard and your sign-off in Claude Code.", href: blob("docs/guides/supervised-runs.md") },
  { color: "var(--cat-testing)", title: "Threat model", text: "What the guard defends against, and what is still open.", href: blob("docs/design/runs-security.md") },
  { color: "var(--info)", title: "What works", text: "What is tested before you rely on it.", href: blob("docs/reference/status.md") },
  { color: "var(--cat-verification)", title: "Skills and the standard", text: "The format every skill follows, and how to validate it.", href: blob("CONTRIBUTING.md") },
  { color: "var(--cat-research)", title: "Bring your own agent", text: "Use the protocol and skills in Codex, Devin, Cursor and more.", href: blob("docs/guides/skills.md") },
];

type Cmd = { cmd: string; you: boolean; text: string };
const COMMANDS: Record<"runs" | "skills", Cmd[]> = {
  runs: [
    { cmd: "sieve team", you: true, text: "Add the team, job board and handoff note to a project." },
    { cmd: "sieve drill [profile]", you: true, text: "Start the inception interview; writes SPEC, PLAN and tasks." },
    { cmd: "sieve approve <run-id>", you: true, text: "Approve the frozen plan. Nothing runs before it." },
    { cmd: "sieve agent <role>", you: true, text: "Open a worker pane with the runs layer attached." },
    { cmd: "sieve next", you: false, text: "What the run should do next." },
    { cmd: 'sieve decide "<choice>"', you: true, text: "Record the decision in the ledger." },
    { cmd: "sieve recall", you: true, text: "Where every run stands, with resume commands." },
    { cmd: "sieve doctor", you: true, text: "Check the guard, ledger and install." },
  ],
  skills: [
    { cmd: "sieve init", you: true, text: "Add the protocol and chosen skills to any project." },
    { cmd: "sieve add <name>", you: true, text: "Pull one more skill from the registry." },
    { cmd: "sieve validate --strict", you: false, text: "Check skills against the standard." },
    { cmd: "sieve check", you: true, text: "Report stale skills and pending items." },
    { cmd: "sieve bridge", you: true, text: "Write the file each agent reads." },
    { cmd: "sieve list", you: false, text: "Show installed skills." },
  ],
};

const TOC: [string, [string, string][]][] = [
  ["Start", [["Overview", "#top"], ["Set up the team", blob("docs/guides/team.md")], ["Your first run", blob("docs/guides/supervised-runs.md")]]],
  ["Concepts", CONCEPTS.slice(0, 4).map((c) => [c.title, c.href])],
  ["Toolkit", [["Skill library", blob("docs/guides/skills.md")], ["Write a skill", blob("CONTRIBUTING.md")], ["Commands", "#commands"]]],
  ["More", [["Roadmap", blob("docs/roadmap.md")], ["Report a security issue", blob(".github/SECURITY.md")]]],
];

export function DocsHome() {
  const [q, setQ] = useState("");
  const [tab, setTab] = useState<"runs" | "skills">("runs");
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (e.key === "/" && t?.tagName !== "INPUT" && t?.tagName !== "TEXTAREA") {
        e.preventDefault();
        input.current?.focus();
      }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);

  const searching = q.trim().length > 0;
  const concepts = filterDocs(CONCEPTS, q);
  const cmds = searching ? filterDocs([...COMMANDS.runs, ...COMMANDS.skills], q) : COMMANDS[tab];

  return (
    <div className="site" id="top">
      <SiteNav here="docs" />
      <div className="docs">
        <aside className="toc" aria-label="Docs">
          {TOC.map(([group, links]) => (
            <div key={group}>
              <b>{group}</b>
              {links.map(([label, href]) => (
                <a key={label} href={href} className={label === "Overview" ? "here" : undefined}>
                  {label}
                </a>
              ))}
            </div>
          ))}
        </aside>
        <main>
          <h1 style={{ fontSize: "clamp(36px, 4.4vw, 52px)" }}>Docs</h1>
          <p className="lede">From an idea to verified work, with agents you can trust. Start with the three steps, then read the concept you need.</p>
          <label className="search">
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" strokeWidth="1.6" />
              <path d="M11 11l3.5 3.5" stroke="currentColor" strokeWidth="1.6" />
            </svg>
            <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search concepts and commands" aria-label="Search concepts and commands" />
            <kbd>/</kbd>
          </label>

          {!searching && (
            <>
              <h2 className="sec">Start here</h2>
              <div className="path">
                <div className="stop">
                  <i />
                  <h3>Install</h3>
                  <p>Clone, link the CLI, install the guard.</p>
                  <pre>npm link &amp;&amp; sieve doctor</pre>
                </div>
                <div className="stop">
                  <i />
                  <h3>Talk it through</h3>
                  <p>The inception layer interviews you and writes the plan.</p>
                  <pre>sieve drill</pre>
                </div>
                <div className="stop gate">
                  <i />
                  <h3>Approve and run</h3>
                  <p>You sign the plan; agents take tasks.</p>
                  <pre>sieve approve &lt;run-id&gt;</pre>
                </div>
              </div>
            </>
          )}

          <h2 className="sec">Concepts</h2>
          {concepts.length > 0 ? (
            <div className="cards">
              {concepts.map((c) => (
                <a className="card" key={c.title} href={c.href}>
                  <h3>
                    <svg width="10" height="10" aria-hidden="true">
                      <rect width="10" height="10" rx="2" fill={c.color} />
                    </svg>
                    {c.title}
                  </h3>
                  <p>{c.text}</p>
                </a>
              ))}
            </div>
          ) : (
            <p className="empty">No concept matches &ldquo;{q.trim()}&rdquo;.</p>
          )}

          <h2 className="sec" id="commands">
            Commands
          </h2>
          {!searching && (
            <div className="tabs" role="group" aria-label="Command group">
              {(["runs", "skills"] as const).map((g) => (
                <button key={g} aria-pressed={tab === g} onClick={() => setTab(g)}>
                  {g === "runs" ? "Runs" : "Skills"}
                </button>
              ))}
            </div>
          )}
          {cmds.length > 0 ? (
            <div className="scroll">
              <table className="ref">
                <thead>
                  <tr>
                    <th>Command</th>
                    <th>Who</th>
                    <th>What it does</th>
                  </tr>
                </thead>
                <tbody>
                  {cmds.map((c) => (
                    <tr key={c.cmd}>
                      <td>
                        <code>{c.cmd}</code>
                      </td>
                      <td>
                        <span className={c.you ? "who you" : "who"}>{c.you ? "you" : "agent or you"}</span>
                      </td>
                      <td>{c.text}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="empty">No command matches &ldquo;{q.trim()}&rdquo;. Run <code>sieve --help</code> for the full list.</p>
          )}
          <p className="note">
            Concept pages open on GitHub. The full command list is in <code>sieve --help</code>.
          </p>
        </main>
      </div>
      <SiteFooter />
    </div>
  );
}
