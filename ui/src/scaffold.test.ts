// Scaffold hashes (Issue #4): one per run kind, fixed per template.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { SCAFFOLD_HASH, scaffoldHash, sha256HexSync } from "./scaffold.ts";
import { treatmentScaffoldHash, parseSavedSession } from "./live-treatment.ts";
import { pinnedScaffoldHash } from "./bot-watch.ts";
import { importScaffoldHash } from "./live-import.ts";
import { listScaffoldHash } from "./live-imports-list.ts";
import { probeScaffoldHash, type ProbeStep } from "./probe-run.ts";
import type { PinnedRequest } from "./watch.ts";

test("sha256HexSync is SHA-256 over UTF-8 (checked against node:crypto)", () => {
  const inputs = [
    "",
    "abc",
    "日本語のテキストと絵文字 😀",
    "x".repeat(55),
    "x".repeat(56),
    "x".repeat(64),
    "y".repeat(4099),
  ];
  for (const s of inputs)
    assert.equal(
      sha256HexSync(s),
      createHash("sha256").update(s, "utf8").digest("hex"),
      `length ${s.length}`,
    );
});

test("every run kind has its own scaffold hash, the same on every call", () => {
  const kinds: PinnedRequest["kind"][] = [
    "watch-add",
    "watch-set",
    "watch-list",
    "list-checkins",
    "remove-import",
  ];
  const steps: ProbeStep[] = ["prepare", "task", "score", "abandon"];
  const all = {
    treatment: treatmentScaffoldHash(),
    import: importScaffoldHash(),
    listing: listScaffoldHash(),
    ...Object.fromEntries(kinds.map((k) => [k, pinnedScaffoldHash(k)])),
    ...Object.fromEntries(
      steps.map((s) => [`probe-${s}`, probeScaffoldHash(s)]),
    ),
  };
  for (const [k, h] of Object.entries(all)) assert.match(h, SCAFFOLD_HASH, k);
  assert.equal(new Set(Object.values(all)).size, Object.keys(all).length);
  assert.equal(treatmentScaffoldHash(), all.treatment);
  assert.equal(probeScaffoldHash("task"), all["probe-task"]);
});

test("a brief that renders empty from its placeholders is refused, not hashed", () => {
  assert.throws(() => scaffoldHash([""]), /rendered empty/);
  assert.throws(() => scaffoldHash([]), /rendered empty/);
  assert.notEqual(scaffoldHash(["a", "b"]), scaffoldHash(["a\nb"]));
});

test("a saved live session keeps its scaffold hash; older records without one stay valid", () => {
  const base = {
    v: 1,
    slot: "wall-doctor-live-1",
    config: {
      appDir: "/work/wall-doctor",
      target: "/repos/app",
      copyDir: "/tmp/wd-copy",
    },
    startedAt: "2026-11-21T00:00:00.000Z",
    decisions: [],
  };
  const h = treatmentScaffoldHash();
  assert.deepEqual(parseSavedSession({ ...base, scaffoldHash: h }), {
    ...base,
    scaffoldHash: h,
  });
  assert.deepEqual(parseSavedSession(base), base);
  for (const bad of ["", "abc", h.toUpperCase(), 7])
    assert.equal(parseSavedSession({ ...base, scaffoldHash: bad }), null);
});
