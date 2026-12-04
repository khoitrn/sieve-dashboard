import { fetchRaw } from "./github";
import { stripFrontmatter } from "./sieve-repo";
import type { SieveIndex } from "./types";

/** The Sieve repo the System and Docs tabs describe. Override with NEXT_PUBLIC_SIEVE_SOURCE=owner/repo. */
const SOURCE = (process.env.NEXT_PUBLIC_SIEVE_SOURCE ?? "khoitrn/sieve").split("/");
export const SIEVE_OWNER = SOURCE[0] || "khoitrn";
export const SIEVE_REPO = SOURCE[1] || "sieve";

export interface SystemRole {
  name: string;
  description: string;
  model: string;
  tools: string[];
  skills: string[];
  file: string;
}
export interface SystemProfile {
  name: string;
  title: string;
  summary: string;
  file: string;
}
export interface SystemManifest {
  name: string;
  version: string;
  roles: SystemRole[];
  profiles: SystemProfile[];
  files: Record<string, string>;
}

export async function getSystemManifest(): Promise<SystemManifest | null> {
  const raw = await fetchRaw(SIEVE_OWNER, SIEVE_REPO, "sieve.system.json");
  if (!raw) return null;
  try {
    return JSON.parse(raw) as SystemManifest;
  } catch {
    return null;
  }
}

export async function getSkillIndex(): Promise<SieveIndex | null> {
  const raw = await fetchRaw(SIEVE_OWNER, SIEVE_REPO, "sieve.index.json");
  if (!raw) return null;
  try {
    return JSON.parse(raw) as SieveIndex;
  } catch {
    return null;
  }
}

/** A markdown file from the Sieve repo, frontmatter removed. */
export async function getSieveDoc(path: string): Promise<string | null> {
  const raw = await fetchRaw(SIEVE_OWNER, SIEVE_REPO, path);
  return raw === null ? null : stripFrontmatter(raw);
}

/** "claude-opus-5-5" -> "Opus". */
export function modelLabel(model: string): string {
  const m = model.match(/claude-([a-z]+)/i);
  return m ? m[1][0].toUpperCase() + m[1].slice(1) : model || "default";
}

export interface MdSection {
  title: string;
  slug: string;
  body: string;
}

export function slugify(s: string): string {
  return s.toLowerCase().replace(/[`*]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

/** Split markdown into "## " sections; text before the first one is returned as `intro`. */
export function splitSections(md: string): { intro: string; sections: MdSection[] } {
  const lines = md.split("\n");
  const sections: MdSection[] = [];
  const intro: string[] = [];
  let cur: MdSection | null = null;
  let inFence = false;
  for (const line of lines) {
    if (/^```/.test(line)) inFence = !inFence;
    const h = !inFence && line.match(/^##\s+(.*)$/);
    if (h) {
      cur = { title: h[1].trim(), slug: slugify(h[1]), body: "" };
      sections.push(cur);
    } else if (cur) cur.body += line + "\n";
    else intro.push(line);
  }
  return { intro: intro.join("\n"), sections };
}
