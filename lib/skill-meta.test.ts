import { test } from "node:test";
import assert from "node:assert/strict";
import { staleness, rolesBySkill, STALE_AFTER_DAYS } from "./skill-meta.ts";
import { PILLARS } from "./pillars.ts";

test("staleness matches sieve check's 90-day window", () => {
  assert.equal(STALE_AFTER_DAYS, 90);
  const today = new Date("2026-12-07T12:00:00Z");
  assert.deepEqual(staleness("2026-12-07", today), { days: 0, stale: false });
  assert.deepEqual(staleness("2026-09-08", today), { days: 90, stale: false });
  assert.deepEqual(staleness("2026-09-07", today), { days: 91, stale: true });
});

test("staleness treats a missing or malformed date as unknown, not stale", () => {
  const today = new Date("2026-12-07T12:00:00Z");
  assert.deepEqual(staleness(undefined, today), { days: null, stale: false });
  assert.deepEqual(staleness("Dec 7", today), { days: null, stale: false });
});

test("rolesBySkill inverts the system manifest", () => {
  const m = rolesBySkill([
    { name: "builder", skills: ["test-driven-development", "ci-fix-loop"] },
    { name: "verifier", skills: ["test-driven-development"] },
    { name: "scanner", skills: [] },
  ]);
  assert.deepEqual(m.get("test-driven-development"), ["builder", "verifier"]);
  assert.deepEqual(m.get("ci-fix-loop"), ["builder"]);
  assert.equal(m.get("code-scan"), undefined);
});

test("pillars mirror sieve's AGENTS.md: seven, research last", () => {
  assert.deepEqual(
    PILLARS.map((p) => p.id),
    ["planning", "testing", "review", "debugging", "verification", "maintenance", "research"],
  );
});
