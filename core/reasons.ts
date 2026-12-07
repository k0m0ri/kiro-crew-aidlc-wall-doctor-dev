/**
 * Language-neutral reasons (Issue #4, localization Phase 1).
 *
 * Every engine sentence that leaves the engine in
 * wall-doctor/diagnosis-result@2 (verdict reasons, barrier titles, target
 * unconfirmed messages) is a code plus parameters. Parameters carry data only
 * (paths, names, counts, enum values), never prose, so a stored result reads
 * the same in every display language. The dashboard renders reasons from its
 * catalog (ui/src/i18n); reasonText() below is the engine's own wording, the
 * single source of the prose fields the engine still prints (evaluate JSON and
 * report, CLI output).
 *
 * Pure TypeScript with no Node or DOM APIs: the dashboard imports it too.
 */

export type ModuleSystem = "commonjs" | "esm";
/** A2 stack dimensions (core/checks/architecture.ts DIMENSIONS keys). */
export type StackDimension = "module" | "test" | "typescript" | "lint";

type NoParams = Record<string, never>;

/** The parameters of each reason code. */
export interface ReasonParams {
  // Adoption verdict reasons (core/adoption.ts computeAdoptionVerdict).
  "verdict.no-material": NoParams;
  "verdict.rules-contradicted": { files: { path: string; count: number }[] };
  "verdict.adoptable": NoParams;
  "verdict.conditional": {
    total: number;
    auto: number;
    human: number;
    unconfirmedTarget: number;
  };
  "verdict.tool-unconfirmed": { count: number };
  "verdict.provisional": NoParams;
  // Barrier titles (finding titles of C2 / H4 / A2, and the C3 / R3 barriers).
  "c2.node-mismatch": { scope: string; claimed: string; actual: string };
  "c2.module-mismatch": {
    scope: string;
    claimed: ModuleSystem;
    actual: ModuleSystem;
  };
  "c2.test-framework-mismatch": {
    scope: string;
    claimed: string;
    used: string[];
  };
  "c3.missing-paths": { file: string; count: number };
  "r3.unresolved-markers": { file: string; count: number };
  "h4.mcp-command-missing": { server: string };
  "h4.settings-unparseable": { file: string };
  "a2.stack-divergence": { dimensions: StackDimension[] };
  // Unconfirmed items specific to the target (core/inventory.ts, core/adoption.ts).
  "unconfirmed.unreadable-file": NoParams;
  "unconfirmed.json-unparseable": NoParams;
  "unconfirmed.hooks-format": NoParams;
  "unconfirmed.uninterpretable": NoParams;
  "unconfirmed.hook-action": NoParams;
  "unconfirmed.agent-unreadable": NoParams;
  "unconfirmed.settings-unparseable": NoParams;
  "unconfirmed.mcp-command-unverifiable": { server: string };
  "unconfirmed.package-json-unreadable": NoParams;
  "unconfirmed.crew-manifest-unreadable": NoParams;
  /** `error` is the JSON parser's own message (data, not engine prose). */
  "unconfirmed.crew-manifest-unparseable": { error: string };
  "unconfirmed.crew-manifest-bad-agents": NoParams;
}

export type ReasonCode = keyof ReasonParams;

export type ReasonOf<C extends ReasonCode> = {
  code: C;
  params: ReasonParams[C];
};

/** The reasons of the given codes (one union member per code). */
export type ReasonIn<C extends ReasonCode> = { [K in C]: ReasonOf<K> }[C];

export type Reason = ReasonIn<ReasonCode>;

export type VerdictReason = ReasonIn<Extract<ReasonCode, `verdict.${string}`>>;
export type UnconfirmedReason = ReasonIn<
  Extract<ReasonCode, `unconfirmed.${string}`>
>;
export type BarrierReason = ReasonIn<
  Exclude<ReasonCode, `verdict.${string}` | `unconfirmed.${string}`>
>;

/** Builds a reason (the parameters are checked against the code at compile time). */
export const reason = <C extends ReasonCode>(
  code: C,
  ...params: ReasonParams[C] extends NoParams ? [] : [ReasonParams[C]]
): ReasonOf<C> => ({ code, params: params[0] ?? {} }) as unknown as ReasonOf<C>;

/**
 * Prose a wall-doctor/diagnosis-result@1 record stored instead of a reason
 * (records written before Issue #4). It is shown as recorded, in the language
 * it was written in; it is never a code, so no catalog has an entry for it.
 */
export interface RecordedText {
  code: "recorded-text";
  params: { text: string };
}

/** A reason as the dashboard shows it: a code, or the prose of an older record. */
export type ShownReason<R extends Reason = Reason> = R | RecordedText;

export const recordedText = (text: string): RecordedText => ({
  code: "recorded-text",
  params: { text },
});

// ------------------------------------------------------------- validation

type Kind = "string" | "count" | "strings" | "files" | "module" | "dimensions";

const SHAPE: { [C in ReasonCode]: Record<keyof ReasonParams[C], Kind> } = {
  "verdict.no-material": {},
  "verdict.rules-contradicted": { files: "files" },
  "verdict.adoptable": {},
  "verdict.conditional": {
    total: "count",
    auto: "count",
    human: "count",
    unconfirmedTarget: "count",
  },
  "verdict.tool-unconfirmed": { count: "count" },
  "verdict.provisional": {},
  "c2.node-mismatch": { scope: "string", claimed: "string", actual: "string" },
  "c2.module-mismatch": {
    scope: "string",
    claimed: "module",
    actual: "module",
  },
  "c2.test-framework-mismatch": {
    scope: "string",
    claimed: "string",
    used: "strings",
  },
  "c3.missing-paths": { file: "string", count: "count" },
  "r3.unresolved-markers": { file: "string", count: "count" },
  "h4.mcp-command-missing": { server: "string" },
  "h4.settings-unparseable": { file: "string" },
  "a2.stack-divergence": { dimensions: "dimensions" },
  "unconfirmed.unreadable-file": {},
  "unconfirmed.json-unparseable": {},
  "unconfirmed.hooks-format": {},
  "unconfirmed.uninterpretable": {},
  "unconfirmed.hook-action": {},
  "unconfirmed.agent-unreadable": {},
  "unconfirmed.settings-unparseable": {},
  "unconfirmed.mcp-command-unverifiable": { server: "string" },
  "unconfirmed.package-json-unreadable": {},
  "unconfirmed.crew-manifest-unreadable": {},
  "unconfirmed.crew-manifest-unparseable": { error: "string" },
  "unconfirmed.crew-manifest-bad-agents": {},
};

/** Every reason code, in declaration order. */
export const REASON_CODES = Object.keys(SHAPE) as ReasonCode[];

const DIMENSIONS = new Set<string>(["module", "test", "typescript", "lint"]);
const isObj = (v: unknown): v is Record<string, unknown> =>
  v !== null && typeof v === "object" && !Array.isArray(v);
const isCount = (v: unknown): v is number =>
  typeof v === "number" && Number.isInteger(v) && v >= 0;
const isStrs = (v: unknown): v is string[] =>
  Array.isArray(v) && v.every((x) => typeof x === "string");
const exactKeys = (o: Record<string, unknown>, keys: readonly string[]) =>
  Object.keys(o).length === keys.length &&
  keys.every((k) => Object.hasOwn(o, k));

function valueOk(kind: Kind, v: unknown): boolean {
  switch (kind) {
    case "string":
      return typeof v === "string";
    case "count":
      return isCount(v);
    case "strings":
      return isStrs(v);
    case "module":
      return v === "commonjs" || v === "esm";
    case "dimensions":
      return (
        Array.isArray(v) &&
        v.every((x) => typeof x === "string" && DIMENSIONS.has(x))
      );
    case "files":
      return (
        Array.isArray(v) &&
        v.every(
          (f) =>
            isObj(f) &&
            exactKeys(f, ["path", "count"]) &&
            typeof f.path === "string" &&
            isCount(f.count),
        )
      );
  }
}

/** A deep copy of a value valueOk accepted (no shared arrays or objects). */
function copyOf(kind: Kind, v: unknown): unknown {
  if (kind === "files")
    return (v as { path: string; count: number }[]).map((f) => ({
      path: f.path,
      count: f.count,
    }));
  return Array.isArray(v) ? [...v] : v;
}

/**
 * A reason rebuilt from its known fields, or null unless it is exactly one
 * code of REASON_CODES with exactly that code's parameters (no missing, extra
 * or mistyped keys). An unknown code is never shown as text.
 */
export function parseReason(v: unknown): Reason | null {
  if (!isObj(v) || !exactKeys(v, ["code", "params"])) return null;
  if (typeof v.code !== "string" || !Object.hasOwn(SHAPE, v.code)) return null;
  const code = v.code as ReasonCode;
  const shape = SHAPE[code] as Record<string, Kind>;
  const p = v.params;
  if (!isObj(p) || !exactKeys(p, Object.keys(shape))) return null;
  const params: Record<string, unknown> = {};
  for (const [k, kind] of Object.entries(shape)) {
    if (!valueOk(kind, p[k])) return null;
    params[k] = copyOf(kind, p[k]);
  }
  return { code, params } as Reason;
}

/** parseReason, narrowed to the codes of one family (verdict. / unconfirmed. / barrier). */
export function parseReasonIn<R extends Reason>(
  v: unknown,
  accepts: (r: Reason) => r is R,
): R | null {
  const r = parseReason(v);
  return r && accepts(r) ? r : null;
}

export const isVerdictReason = (r: Reason): r is VerdictReason =>
  r.code.startsWith("verdict.");
export const isUnconfirmedReason = (r: Reason): r is UnconfirmedReason =>
  r.code.startsWith("unconfirmed.");
export const isBarrierReason = (r: Reason): r is BarrierReason =>
  !isVerdictReason(r) && !isUnconfirmedReason(r);

// --------------------------------------------------------- engine wording

const MODULE_LABEL: Record<ModuleSystem, string> = {
  commonjs: "CommonJS",
  esm: "ESM",
};
/** The engine's labels of the A2 dimensions (architecture.ts DIMENSIONS). */
export const STACK_DIMENSION_LABEL: Record<StackDimension, string> = {
  module: "モジュール方式(type)",
  test: "テストFW",
  typescript: "TypeScript",
  lint: "Lint",
};

const CREW_AGENTS_UNKNOWN = "。Crew app のエージェント定義を特定できない";

/** The engine's own (Japanese) wording of a reason: the prose the engine prints. */
export function reasonText(r: Reason): string {
  switch (r.code) {
    case "verdict.no-material":
      return "診断できる材料が無い（README / LICENSE などの付随ファイルしか無い）。上記の指摘は材料が無いことの記録であり、障壁としては数えていない";
    case "verdict.rules-contradicted":
      return `移行元ルールの矛盾が多く、memory に載せる前に作り直しが要る: ${r.params.files
        .map((f) => `${f.path}（人判断の C2 障壁 ${f.count} 件）`)
        .join(", ")}（人判断の C2 障壁が 1 ファイルに 2 件以上）`;
    case "verdict.adoptable":
      return "導入を止める障壁が 0 件、対象固有の未確認が 0 件";
    case "verdict.conditional": {
      const p = r.params;
      return `導入を止める障壁 ${p.total} 件（自動 ${p.auto} / 人判断 ${p.human}）、対象固有の未確認 ${p.unconfirmedTarget} 件。いずれも下記の作業・確認項目として列挙できる`;
    }
    case "verdict.tool-unconfirmed":
      return `ツール側の未確認 ${r.params.count} 件は全リポジトリ共通の注記であり、判定には使わない`;
    case "verdict.provisional":
      return "暫定（未実測）: 静的プローブのみの判定。対象のコード・build・test は実行しておらず、AI-DLC 自体も走らせていない";
    case "c2.node-mismatch":
      return `(a) ${r.params.scope} の Node ${r.params.claimed} が実態（${r.params.actual}）と矛盾`;
    case "c2.module-mismatch":
      return `(b) ${r.params.scope} は ${MODULE_LABEL[r.params.claimed]} と記述しているが実態は ${MODULE_LABEL[r.params.actual]}`;
    case "c2.test-framework-mismatch":
      return `(c) ${r.params.scope} は ${r.params.claimed} を挙げているが、依存は ${r.params.used.join(", ")}`;
    case "c3.missing-paths":
      return `${r.params.file}: 存在しないパス参照 ${r.params.count} 件（memory へ移す前に正しい参照先を決める）`;
    case "r3.unresolved-markers":
      return `${r.params.file}: steering に未決マーカーが ${r.params.count} 行（未決の規則は Mandated にできない）`;
    case "h4.mcp-command-missing":
      return `MCP server「${r.params.server}」の command が対象リポジトリに見つからない`;
    case "h4.settings-unparseable":
      return `${r.params.file} がJSONとしてparseできない`;
    case "a2.stack-divergence":
      return `ユニット間のスタック乖離 ${r.params.dimensions.length} 次元（${r.params.dimensions
        .map((d) => STACK_DIMENSION_LABEL[d])
        .join("、")}）`;
    case "unconfirmed.unreadable-file":
      return "ファイルを読めない";
    case "unconfirmed.json-unparseable":
      return "JSON として parse できない";
    case "unconfirmed.hooks-format":
      return "hooks の形式を解釈できない";
    case "unconfirmed.uninterpretable":
      return "解釈できない";
    case "unconfirmed.hook-action":
      return "hook の action を解釈できない";
    case "unconfirmed.agent-unreadable":
      return "エージェント定義のファイルを読めない";
    case "unconfirmed.settings-unparseable":
      return "JSON として parse できない（MCP の有無と無関係に読めない）";
    case "unconfirmed.mcp-command-unverifiable":
      return `${reasonText({ code: "h4.mcp-command-missing", params: { server: r.params.server } })}（このリポジトリ内では検証できない）`;
    case "unconfirmed.package-json-unreadable":
      return "package.json はあるが読めない/解釈できず、steering と実態の矛盾を検査できない";
    case "unconfirmed.crew-manifest-unreadable":
      return `app.json を読めない${CREW_AGENTS_UNKNOWN}`;
    case "unconfirmed.crew-manifest-unparseable":
      return `app.json が JSON として parse できない（${r.params.error}）${CREW_AGENTS_UNKNOWN}`;
    case "unconfirmed.crew-manifest-bad-agents":
      return `app.json の agents が文字列の配列ではない${CREW_AGENTS_UNKNOWN}`;
  }
}
