// Language-neutral reasons (Issue #4): the engine's codes, their validation
// and the engine's own wording.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { runAdoptionEvaluation } from "./adoption.ts";
import {
  REASON_CODES,
  isBarrierReason,
  isUnconfirmedReason,
  isVerdictReason,
  parseReason,
  reasonText,
} from "./reasons.ts";

/** A target that yields every barrier kind but A2, target unknowns and a not-feasible verdict. */
const RICH: Record<string, string> = {
  "package.json":
    '{"name":"r","type":"module","engines":{"node":">=20"},"devDependencies":{"vitest":"1.0.0"}}',
  ".kiro/steering/tech.md":
    "# Tech\n\n## Runtime\nNode 14 を使う。必ず守ること。\nCommonJS (require) を使う。必ず守ること。\nJest でテストする。必ず守ること。\n\n## Paths\n- See `nope/missing.ts`\n\n## Open\nTBD: choose the database\n",
  ".kiro/settings/mcp.json":
    '{"mcpServers":{"x":{"command":"./bin/missing"},"y":{"command":"/opt/abs"}}}',
  ".kiro/settings/bad.json": "{ broken",
  ".kiro/hooks/a.kiro.hook": "{ nope",
  "src/index.js": "x\n",
};

function withRepo<T>(files: Record<string, string>, fn: (dir: string) => T) {
  const dir = mkdtempSync(join(tmpdir(), "wd-reasons-"));
  try {
    for (const [p, c] of Object.entries(files)) {
      mkdirSync(dirname(join(dir, p)), { recursive: true });
      writeFileSync(join(dir, p), c);
    }
    return fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test("the engine's prose is its reasons' wording: barrier titles, unknowns, verdict reasons", () => {
  const a = withRepo(RICH, (d) => runAdoptionEvaluation(d).adoption);
  assert.equal(a.verdict.key, "not-feasible");
  assert.deepEqual([...new Set(a.barriers.map((b) => b.id))].sort(), [
    "C2",
    "C3",
    "H4",
    "R3",
  ]);
  for (const b of a.barriers) {
    assert.deepEqual(parseReason(b.reason), b.reason, b.key);
    assert.ok(isBarrierReason(b.reason));
    assert.equal(b.title, reasonText(b.reason));
  }
  const target = a.unconfirmed.filter((u) => u.scope === "target");
  assert.ok(target.length >= 3);
  for (const u of target) {
    assert.ok(u.scope === "target" && isUnconfirmedReason(u.reason));
    assert.equal(u.message, reasonText(u.reason));
  }
  assert.ok(a.verdict.reasonCodes.every(isVerdictReason));
  assert.deepEqual(a.verdict.reasons, a.verdict.reasonCodes.map(reasonText));
  assert.equal(a.verdict.reasonCodes.at(-1)?.code, "verdict.provisional");
});

test("parseReason accepts exactly one known code with exactly its parameters", () => {
  assert.equal(REASON_CODES.length, new Set(REASON_CODES).size);
  const ok = {
    code: "c3.missing-paths",
    params: { file: "a.md", count: 2 },
  };
  assert.deepEqual(parseReason(ok), ok);
  for (const bad of [
    null,
    "c3.missing-paths",
    { code: "c3.missing-paths" },
    { ...ok, extra: 1 },
    { ...ok, code: "c3.unknown" },
    { ...ok, params: { file: "a.md" } },
    { ...ok, params: { file: "a.md", count: 2, text: "x" } },
    { ...ok, params: { file: "a.md", count: -1 } },
    { ...ok, params: { file: 1, count: 2 } },
    {
      code: "c2.module-mismatch",
      params: { scope: "s", claimed: "cjs", actual: "esm" },
    },
    {
      code: "a2.stack-divergence",
      params: { dimensions: ["module", "colour"] },
    },
    { code: "verdict.rules-contradicted", params: { files: [{ path: "a" }] } },
    { code: "verdict.adoptable", params: { text: "prose" } },
  ])
    assert.equal(parseReason(bad), null, JSON.stringify(bad));
  // The copy shares nothing with its input.
  const files = [{ path: "a.md", count: 2 }];
  const r = parseReason({
    code: "verdict.rules-contradicted",
    params: { files },
  });
  files[0]!.path = "changed";
  assert.deepEqual(r, {
    code: "verdict.rules-contradicted",
    params: { files: [{ path: "a.md", count: 2 }] },
  });
});
