// The UI catalogs and the rendering-only localization (Issue #4).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  DEFAULT_LANG,
  LANG_STORE_KEY,
  MESSAGES,
  en,
  ja,
  parseLang,
  reasonLine,
  storageLangStore,
  type Messages,
} from "./i18n/index.ts";
import {
  REASON_CODES,
  recordedText,
  type Reason,
  type ReasonCode,
} from "../../core/reasons.ts";
import { buildPinnedPrompt } from "./bot-watch.ts";
import type { PinnedRequest } from "./watch.ts";

const src = (f: string) =>
  readFileSync(new URL(`./${f}`, import.meta.url), "utf8");

/** Every key path of a catalog, with the kind of value at it. */
function shape(v: unknown, at = ""): string[] {
  if (typeof v === "function") return [`${at}:fn`];
  if (typeof v === "string") return [`${at}:string`];
  if (v !== null && typeof v === "object")
    return Object.keys(v)
      .sort()
      .flatMap((k) => shape((v as Record<string, unknown>)[k], `${at}.${k}`));
  return [`${at}:${typeof v}`];
}

test("en and ja have exactly the same keys, each with the same kind of value", () => {
  assert.deepEqual(shape(ja), shape(en));
  assert.deepEqual(Object.keys(MESSAGES).sort(), ["en", "ja"]);
  // Every engine reason code has its text, and nothing else is in `reason`.
  for (const m of [en, ja])
    assert.deepEqual(Object.keys(m.reason).sort(), [...REASON_CODES].sort());
});

test("a missing catalog entry is a type error, never a runtime fallback", () => {
  // Both catalogs are annotated with Messages, which npm run build typechecks.
  for (const f of ["i18n/en.ts", "i18n/ja.ts"])
    assert.match(src(f), /export const (en|ja): Messages = \{/);
  const types = src("i18n/types.ts");
  assert.match(types, /\[C in ReasonCode\]:/);
  // The renderer looks up the page's own catalog only: no second language,
  // no default text.
  const index = src("i18n/index.ts");
  const body = index.slice(index.indexOf("export function reasonLine"));
  assert.doesNotMatch(body, /\ben\b|\bja\b|MESSAGES|DEFAULT_LANG|\?\?/);
});

/** Parameters that satisfy each code (core/reasons.ts SHAPE). */
const SAMPLE: { [C in ReasonCode]: Extract<Reason, { code: C }>["params"] } = {
  "verdict.no-material": {},
  "verdict.rules-contradicted": {
    files: [
      { path: ".kiro/steering/tech.md", count: 3 },
      { path: ".kiro/steering/product.md", count: 2 },
    ],
  },
  "verdict.adoptable": {},
  "verdict.conditional": { total: 4, auto: 3, human: 1, unconfirmedTarget: 1 },
  "verdict.tool-unconfirmed": { count: 2 },
  "verdict.provisional": {},
  "c2.node-mismatch": {
    scope: "steering",
    claimed: "16",
    actual: "engines.node = >=20",
  },
  "c2.module-mismatch": {
    scope: "steering",
    claimed: "commonjs",
    actual: "esm",
  },
  "c2.test-framework-mismatch": {
    scope: "steering / CLAUDE.md",
    claimed: "Jest",
    used: ["Vitest", "Mocha"],
  },
  "c3.missing-paths": { file: ".kiro/steering/structure.md", count: 2 },
  "r3.unresolved-markers": { file: ".kiro/steering/tech.md", count: 1 },
  "h4.mcp-command-missing": { server: "local-db" },
  "h4.settings-unparseable": { file: ".kiro/settings/mcp.json" },
  "a2.stack-divergence": { dimensions: ["module", "test"] },
  "unconfirmed.unreadable-file": {},
  "unconfirmed.json-unparseable": {},
  "unconfirmed.hooks-format": {},
  "unconfirmed.uninterpretable": {},
  "unconfirmed.hook-action": {},
  "unconfirmed.agent-unreadable": {},
  "unconfirmed.settings-unparseable": {},
  "unconfirmed.mcp-command-unverifiable": { server: "local-db" },
  "unconfirmed.package-json-unreadable": {},
  "unconfirmed.crew-manifest-unreadable": {},
  "unconfirmed.crew-manifest-unparseable": { error: "Unexpected token" },
  "unconfirmed.crew-manifest-bad-agents": {},
};

test("every reason renders in both languages, with its data and in that language", () => {
  const kana = /[\u3040-\u30ff]/;
  for (const code of REASON_CODES) {
    const r = { code, params: SAMPLE[code] } as Reason;
    const e = reasonLine(en, r);
    const j = reasonLine(ja, r);
    assert.ok(e.length > 0 && j.length > 0, code);
    assert.doesNotMatch(e, kana, `${code} (en) has Japanese text`);
    assert.match(j, kana, `${code} (ja) has no Japanese text`);
    // Parameter values (paths, names, counts) reach the text unchanged.
    for (const v of Object.values(SAMPLE[code]).flat())
      for (const x of typeof v === "object" ? Object.values(v) : [v])
        if (typeof x === "string" && !["commonjs", "esm"].includes(x)) {
          if (code === "a2.stack-divergence") continue; // keys, shown as labels
          assert.ok(e.includes(x) && j.includes(x), `${code}: ${x}`);
        }
  }
});

test("prose of an older @1 record is shown as recorded, in either language", () => {
  const r = recordedText("導入を止める障壁 1 件");
  assert.equal(reasonLine(en, r), "導入を止める障壁 1 件");
  assert.equal(reasonLine(ja, r), "導入を止める障壁 1 件");
});

test("the page opens in Japanese and remembers the choice; anything else stored is the default", () => {
  assert.equal(DEFAULT_LANG, "ja");
  assert.equal(parseLang(null), "ja");
  for (const v of ['"fr"', "en", "", "{", '["en"]', "42"])
    assert.equal(parseLang(v), "ja", v);
  assert.equal(parseLang('"en"'), "en");
  const kept = new Map<string, string>();
  const storage = {
    getItem: (k: string) => kept.get(k) ?? null,
    setItem: (k: string, v: string) => void kept.set(k, v),
  };
  const store = storageLangStore(storage);
  assert.equal(store.load(), "ja");
  store.save("en");
  assert.equal(kept.get(LANG_STORE_KEY), '"en"');
  assert.equal(store.load(), "en");
  // Blocked storage: the choice lives for this mount only.
  const blocked = storageLangStore({
    getItem: () => {
      throw new Error("blocked");
    },
    setItem: () => {
      throw new Error("blocked");
    },
  });
  assert.equal(blocked.load(), "ja");
  assert.doesNotThrow(() => blocked.save("en"));
});

test("no brief builder imports the catalog: briefs stay canonical English", () => {
  for (const f of [
    "bot-watch.ts",
    "live-treatment.ts",
    "live-import.ts",
    "live-imports-list.ts",
    "probe-run.ts",
    "watch.ts",
    "scaffold.ts",
  ])
    assert.doesNotMatch(src(f), /from "\.\/i18n/, `${f} imports the catalog`);
});

test("RUN_LABEL is split: the pinned briefs keep their first line whatever the page calls the run", () => {
  const APP = "/work/wall-doctor";
  const NONCE = "0123456789abcdef0123456789abcdef";
  const first: Record<PinnedRequest["kind"], [PinnedRequest, string]> = {
    "watch-add": [
      {
        kind: "watch-add",
        path: "/home/u/wall-doctor-imports/app-0123abcd",
        diagnosedAt: "2026-11-22T13:05:00.000Z",
      },
      "Wall Doctor bot watch registration, started from the dashboard. Follow these steps exactly.",
    ],
    "watch-set": [
      { kind: "watch-set", projectKey: "app-0123abcd", watched: false },
      "Wall Doctor bot watch change, started from the dashboard. Follow these steps exactly.",
    ],
    "watch-list": [
      { kind: "watch-list" },
      "Wall Doctor bot watch state, started from the dashboard. Follow these steps exactly.",
    ],
    "list-checkins": [
      { kind: "list-checkins", page: 0 },
      "Wall Doctor bot check-in listing, started from the dashboard. Follow these steps exactly.",
    ],
    "remove-import": [
      {
        kind: "remove-import",
        path: "/home/u/wall-doctor-imports/app-0123abcd",
      },
      "Wall Doctor delete, started from the dashboard. Follow these steps exactly.",
    ],
  };
  for (const [kind, [r, line]] of Object.entries(first)) {
    assert.equal(buildPinnedPrompt(APP, r, NONCE).split("\n")[0], line, kind);
    // The page's own labels are the catalog's, in both languages.
    const k = kind as PinnedRequest["kind"];
    for (const m of [en, ja] as Messages[]) assert.ok(m.run[k].length > 0);
    assert.ok(!buildPinnedPrompt(APP, r, NONCE).includes(ja.run[k]));
  }
  assert.doesNotMatch(src("bot-watch.ts"), /\bRUN_LABEL\b/);
});
