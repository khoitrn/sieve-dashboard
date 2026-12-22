// Per-skill metadata shown in the Library: which run roles load a skill, and
// whether it is past the review window. Pure functions, no imports, so
// `node --test` can run them without a build.

/** Same window `sieve check` uses for staleness. */
export const STALE_AFTER_DAYS = 90;

const DAY_MS = 24 * 60 * 60 * 1000;

export function staleness(
  lastReviewed: string | undefined | null,
  today: Date = new Date(),
): { days: number | null; stale: boolean } {
  if (!lastReviewed || !/^\d{4}-\d{2}-\d{2}$/.test(lastReviewed)) return { days: null, stale: false };
  const reviewed = Date.UTC(+lastReviewed.slice(0, 4), +lastReviewed.slice(5, 7) - 1, +lastReviewed.slice(8, 10));
  const now = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
  const days = Math.round((now - reviewed) / DAY_MS);
  return { days, stale: days > STALE_AFTER_DAYS };
}

/** skill name -> role names that load it, from sieve.system.json's roles. */
export function rolesBySkill(roles: { name: string; skills: string[] }[]): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const r of roles) {
    for (const s of r.skills) out.set(s, [...(out.get(s) ?? []), r.name]);
  }
  return out;
}
