import { test } from "node:test";
import assert from "node:assert/strict";
import { toolAccess, roleJob, groupByPillar, filterDocs } from "./intro-data.ts";

test("toolAccess maps a role's tools to the five columns the page shows", () => {
  assert.deepEqual(toolAccess(["Read", "Grep", "Glob", "WebSearch", "WebFetch", "Write", "Bash", "Skill"]), {
    read: true, write: true, edit: false, shell: true, web: true,
  });
  assert.deepEqual(toolAccess(["Grep"]), { read: true, write: false, edit: false, shell: false, web: false });
  assert.deepEqual(toolAccess(["Edit", "WebFetch"]).web, true);
  assert.deepEqual(toolAccess([]), { read: false, write: false, edit: false, shell: false, web: false });
});

test("roleJob gives the short blurb for known roles and falls back to the manifest text", () => {
  assert.match(roleJob("builder", "long text"), /worktree/);
  assert.equal(roleJob("newrole", "From the manifest."), "From the manifest.");
});

test("groupByPillar keeps pillar order, drops empty pillars and unknown categories", () => {
  const pillars = [{ id: "planning" }, { id: "testing" }, { id: "research" }];
  const skills = [
    { name: "b", category: "research" },
    { name: "a", category: "planning" },
    { name: "x", category: "mystery" },
  ];
  assert.deepEqual(
    groupByPillar(skills, pillars).map((p) => [p.id, p.names]),
    [["planning", ["a"]], ["research", ["b"]]],
  );
});

test("filterDocs matches any field, ignores case, and returns everything for a blank query", () => {
  const items = [
    { title: "Inception layer", text: "SPEC and PLAN" },
    { title: "The ledger", text: "decisions" },
  ];
  assert.equal(filterDocs(items, "").length, 2);
  assert.deepEqual(filterDocs(items, "spec").map((i) => i.title), ["Inception layer"]);
  assert.deepEqual(filterDocs(items, "  LEDGER ").map((i) => i.title), ["The ledger"]);
  assert.equal(filterDocs(items, "zzz").length, 0);
});
