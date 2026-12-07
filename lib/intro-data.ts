/** Pure helpers for the public intro and docs pages. Kept free of React so node --test can run them. */

export interface ToolAccess {
  read: boolean;
  write: boolean;
  edit: boolean;
  shell: boolean;
  web: boolean;
}

/** A role's Claude Code tools, folded into the five columns the intro shows. */
export function toolAccess(tools: string[]): ToolAccess {
  const has = (...names: string[]) => names.some((n) => tools.includes(n));
  return {
    read: has("Read", "Grep", "Glob"),
    write: has("Write"),
    edit: has("Edit"),
    shell: has("Bash"),
    web: has("WebSearch", "WebFetch"),
  };
}

const JOBS: Record<string, string> = {
  interviewer: "Runs the inception layer: talks the idea through, then freezes SPEC and PLAN for you.",
  lead: "Checks the plan is approved, hands out tasks, tracks status. Never edits code.",
  reader: "Turns each raw source into one note with provenance. No shell, no web.",
  researcher: "Fetches sources from the web. Cannot see your private notes.",
  synthesizer: "Works only from reviewed notes to find gaps and next moves.",
  builder: "Builds one task in its own git worktree, test first.",
  verifier: "Fresh eyes. Checks each task against SPEC, with evidence.",
  scanner: "Cheap, read-only triage, scans and summaries.",
};

/** Short blurb for a known role; a new role shows its manifest description. */
export function roleJob(name: string, description: string): string {
  return JOBS[name] ?? description;
}

/** Skills grouped under the pillars, in pillar order; empty pillars and unknown categories drop out. */
export function groupByPillar<P extends { id: string }>(
  skills: { name: string; category: string }[],
  pillars: P[],
): (P & { names: string[] })[] {
  return pillars
    .map((p) => ({ ...p, names: skills.filter((s) => s.category === p.id).map((s) => s.name) }))
    .filter((p) => p.names.length > 0);
}

/** Case-insensitive match on any string field; a blank query keeps everything. */
export function filterDocs<T extends Record<string, unknown>>(items: T[], query: string): T[] {
  const q = query.trim().toLowerCase();
  if (!q) return items;
  return items.filter((i) => Object.values(i).some((v) => typeof v === "string" && v.toLowerCase().includes(q)));
}
