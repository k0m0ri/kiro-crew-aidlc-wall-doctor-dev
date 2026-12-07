// 日本語の UI カタログ（Issue #4）。キーは en.ts と同じで、型（Messages）で
// 揃っていることを保証する。用語は README.ja.md とエンジンの表記に合わせる
// （障壁・承認・却下・根拠・暫定・対象固有・見守り。判定ラベルはエンジンと同じ）。
import type { Messages } from "./types.ts";

const MODULE: Record<"commonjs" | "esm", string> = {
  commonjs: "CommonJS",
  esm: "ESM",
};
const DIMENSION: Record<"module" | "test" | "typescript" | "lint", string> = {
  module: "モジュール方式",
  test: "テストフレームワーク",
  typescript: "TypeScript",
  lint: "Lint",
};
const CREW_AGENTS_UNKNOWN = "ため、Crew アプリのエージェント定義を特定できない";

export const ja: Messages = {
  lang: { label: "表示言語", group: "表示言語" },
  theme: {
    label: "テーマ",
    group: "テーマ",
    standard: "標準",
    halloween: "ハロウィン",
  },
  header: {
    datasetGroup: "データセット",
    subtitleLive: (t) =>
      `${t ? `${t} の` : ""}ライブセッション: 障壁の確認、承認、修正`,
    subtitleImport: (n) =>
      `${n} の記録: ライブセッションの診断で見つかった障壁`,
    subtitleCheckin: (n) =>
      `${n} の Bot チェックイン: 毎週のチェックインで見つかった障壁`,
    subtitleDataset: (n) =>
      `組み込みデータセット: ${n} に AI-DLC を導入できるか。自分のリポジトリを診断するには「ライブセッション」を開いてください。`,
    liveTab: (t, diagnosed) =>
      !t
        ? "ライブセッション"
        : diagnosed
          ? `ライブ診断: ${t}`
          : `ライブセッション: ${t}`,
  },
  verdict: {
    adoptable: {
      label: "導入可能",
      blurb: "導入を止める障壁も、対象固有の未確認もありません。",
    },
    conditional: {
      label: "条件付き可能",
      blurb: "挙げた障壁を取り除き、未確認の項目を確かめれば導入できます。",
    },
    "not-feasible": {
      label: "まだ無理",
      blurb:
        "部分的な修正では足りず、プロジェクトのルールを作り直す必要があります。",
    },
    undeterminable: {
      label: "判定不能",
      blurb: "導入できるかを判断する材料が足りません。",
    },
  },
  remediation: {
    auto: {
      label: "自動で修正可",
      meaning:
        "Wall Doctor の修正で取り除ける障壁です。修正は承認した後に、プロジェクトのコピーに対してだけ行います。",
    },
    human: {
      label: "人の判断が必要",
      meaning:
        "修正では取り除けない障壁です。プロジェクト側で、人が判断するか手で直す必要があります。",
    },
  },
  unconfirmedPill: {
    label: "対象固有の未確認",
    meaning:
      "Wall Doctor がリポジトリの中で確かめられなかった項目です。手作業で確認してください。確認するまでは、判定上は未解決として扱います。",
  },
  provisionalChip: "暫定・静的な評価",
  miniBar: { group: "導入判定の要約", provisional: "暫定（静的な評価）" },
  summary: (c) => {
    const parts = [
      `障壁 ${c.total} 件（自動 ${c.auto} / 人の判断 ${c.human}）`,
    ];
    if (c.unconfirmedTarget > 0)
      parts.push(`対象固有の未確認 ${c.unconfirmedTarget} 件`);
    return parts.join(" · ");
  },
  hero: {
    heading: { before: "", after: " の導入判定" },
    liveHeading: { before: "", after: " の導入判定（ライブ）" },
    baseline: (v, h) => `基準: AI-DLC ${v} / 導入先ハーネス: ${h}`,
    statVerdict: "導入判定",
    statBarriers: "導入を止める障壁",
    statAuto: "自動で修正可",
    statHuman: "人の作業が必要",
    decidedBy: (n) => `判定の根拠（${n} 件）`,
    noDrivers: "導入を止める障壁も、対象固有の未確認もありません。",
    provisional:
      "暫定: 静的な評価だけで判定しています。対象リポジトリのビルド、テスト、実行は行っていません。",
    provisionalLive:
      "暫定: 静的な評価だけで判定しています。この判定のために、対象リポジトリのビルド、テスト、実行は行っていません。",
    constructionNote:
      "この判定は AI-DLC の導入だけを扱います。ビルドやテストが通るかどうかは後の AI-DLC の Construction フェーズで問題になることなので、判定には含めていません。",
    constructionPointer: (s5) =>
      `ビルドとテストの静的な痕跡は、「${s5}」の「Other observations」にあります。`,
    aidlcFound: (v) => `対象リポジトリで AI-DLC を検出: ${v}`,
    noAidlc: "対象リポジトリに AI-DLC は導入されていません。",
    whyRecorded: "判定の理由（記録時のエンジン出力）",
    whyLive: "判定の理由",
    liveProvenance: (op, at, slot) =>
      `${op} が実行 · treat コマンドの出力から直接読み取り · 診断 ${at}${slot ? ` · セッション ${slot}` : ""}`,
    byKind: "種類別の障壁",
    kindTable: {
      check: "チェック",
      barriers: "障壁",
      auto: "自動で修正可",
      human: "人の作業が必要",
    },
    liveNoEvidence: {
      before:
        "ライブの診断行には所見の根拠が含まれません。ファイルと行の根拠は、対象リポジトリで ",
      after: " を実行すると確認できます。",
    },
  },
  section: {
    blocks: {
      title: "導入を止めているもの",
      hint: "障壁は取り除くまで導入を止めます。それぞれにチェック ID、誰が直せるか、その根拠を示します。",
      liveHint:
        "ライブ診断で見つかった障壁です。チェック ID ごとの件数と、自動で直せるか人の作業が要るかを示します。",
    },
    assets: {
      title: "既存資産の行き先",
      hint: "既存の資産が AI-DLC のどこに載るか、導入すると効力を失うものはどれかを示します。",
    },
    tried: {
      title: "試せる修正",
      hint: "障壁を取り除くための修正です。修正の記録があるときだけ表示します。",
    },
    worked: {
      title: "修正の効果",
      hint: "各値の Before | After | Δ と、その出どころを示します。▲ 改善、▼ 悪化、◆ 変化したが良し悪しは不明、= 変化なし。",
    },
    reference: {
      title: "参考: 旧スコア",
      hint: "以前の 5 軸スコアと判定です（止まったプロジェクトを立て直すという旧来の前提によるもの）。参考として載せており、判断の中心は上の導入判定です。",
    },
    harness: {
      title: "ハーネスの観察（記録済みの実験）",
      hint: "プロジェクトのハーネスにルールを固定し、その後に生成されたコードがルールを守っているかをチェッカーで測った記録です（チェッカーは毎回同じ結果を返します）。アプリの外で記録した静的な内容で、ここでは実行しません。どのデータセットでも同じ内容です。",
    },
    live: {
      title: "ライブセッション",
      hint: "セッションを始め、承認を進めて、実測した結果を確認します。",
    },
  },
  blockers: {
    noBarriers: "障壁は見つかりませんでした。",
    evidence: "根拠",
    noEvidence: "データの中に、対応する所見の根拠がありません。",
    targetUnconfirmed: (n) => `対象固有の未確認（${n} 件）`,
    noTargetUnconfirmed: "ありません。ある場合だけ判定に数えます。",
    toolUnknowns: (n) => `注記: ツール側の未確認（${n} 件）`,
    toolNote: "どのリポジトリでも確認できない項目のため、判定には使いません。",
  },
  run: {
    "watch-add": "Bot の見守り登録",
    "watch-set": "見守りの停止・再開",
    "watch-list": "見守りの状態",
    "list-checkins": "Bot のチェックイン一覧",
    "remove-import": "削除",
    readOnly: (label) => `${label}（読み取りのみ）`,
    listingPage: (page, pages) =>
      `Bot のチェックイン一覧（読み取りのみ）: ${pages !== undefined ? `${page} / ${pages} ページ` : `${page} ページ目`}`,
  },
  pinned: {
    waiting: (t) => `${t}: 承認待ち`,
    noInput: "（入力内容は表示されていません）",
    noDeliveryId:
      "このページからは判断できない承認です（配信 ID がありません）。Crew のチャットで判断してください。",
    notOffered: (r) => `ここでは承認できません（${r}）`,
    approve: "承認",
    reject: "却下",
    waitingCommand: (t) => `${t}: コマンドの実行を待っています…`,
    session: (t, slot) => `${t}のセッション: ${slot}`,
    lastRead: (rows, approvals, open) =>
      ` · 最終読み取り: ${rows} 行、うち承認 ${approvals} 行（未決 ${open}）`,
    notRead: " · まだ読み取っていません",
    retry: (t) =>
      `やり直すには同じボタンをもう一度押してください。詳しい経過は Crew のチャットにある「${t}」のセッションで確認できます。`,
  },
  reason: {
    "verdict.no-material":
      "診断できる材料がありません（README や LICENSE などの付随ファイルしかありません）。上の所見は材料がないことの記録で、障壁には数えていません。",
    "verdict.rules-contradicted": (p) =>
      `移行元のルールに矛盾が多く、memory に載せる前に作り直す必要があります: ${p.files
        .map((f) => `${f.path}（人の判断が要る C2 障壁 ${f.count} 件）`)
        .join(
          "、",
        )}。基準は、人の判断が要る C2 障壁が 1 ファイルに 2 件以上あることです。`,
    "verdict.adoptable":
      "導入を止める障壁はなく、対象固有の未確認もありません。",
    "verdict.conditional": (p) =>
      `導入を止める障壁が ${p.total} 件（自動 ${p.auto} / 人の判断 ${p.human}）、対象固有の未確認が ${p.unconfirmedTarget} 件あります。いずれも下に、作業または確認の項目として挙げています。`,
    "verdict.tool-unconfirmed": (p) =>
      `ツール側の未確認 ${p.count} 件はどのリポジトリにも共通する注記なので、判定には使っていません。`,
    "verdict.provisional":
      "暫定（未実測）: 静的な検査だけによる判定です。対象のコード、ビルド、テストは実行しておらず、AI-DLC 自体も動かしていません。",
    "c2.node-mismatch": (p) =>
      `(a) ${p.scope} の Node ${p.claimed} が実態（${p.actual}）と食い違っている`,
    "c2.module-mismatch": (p) =>
      `(b) ${p.scope} には ${MODULE[p.claimed]} と書かれているが、実態は ${MODULE[p.actual]}`,
    "c2.test-framework-mismatch": (p) =>
      `(c) ${p.scope} は ${p.claimed} を挙げているが、依存にあるのは ${p.used.join("、")}`,
    "c3.missing-paths": (p) =>
      `${p.file}: 存在しないパスへの参照が ${p.count} 件（memory に移す前に正しい参照先を決める）`,
    "r3.unresolved-markers": (p) =>
      `${p.file}: steering に未決のマーカーが ${p.count} 行（未決のルールは Mandated にできない）`,
    "h4.mcp-command-missing": (p) =>
      `MCP サーバー「${p.server}」の command が対象リポジトリにない`,
    "h4.settings-unparseable": (p) => `${p.file} を JSON として解析できない`,
    "a2.stack-divergence": (p) =>
      `ユニット間でスタックが ${p.dimensions.length} 項目食い違っている（${p.dimensions
        .map((d) => DIMENSION[d])
        .join("、")}）`,
    "unconfirmed.unreadable-file": "ファイルを読めない",
    "unconfirmed.json-unparseable": "JSON として解析できない",
    "unconfirmed.hooks-format": "hooks の形式を解釈できない",
    "unconfirmed.uninterpretable": "内容を解釈できない",
    "unconfirmed.hook-action": "hook の action を解釈できない",
    "unconfirmed.agent-unreadable": "エージェント定義のファイルを読めない",
    "unconfirmed.settings-unparseable":
      "JSON として解析できず、MCP の設定があるかどうかも読み取れない",
    "unconfirmed.mcp-command-unverifiable": (p) =>
      `MCP サーバー「${p.server}」の command が対象リポジトリにない（このリポジトリの中では確かめられない）`,
    "unconfirmed.package-json-unreadable":
      "package.json はあるが、読めないか解釈できないため、steering と実態の食い違いを検査できない",
    "unconfirmed.crew-manifest-unreadable": `app.json を読めない${CREW_AGENTS_UNKNOWN}`,
    "unconfirmed.crew-manifest-unparseable": (p) =>
      `app.json を JSON として解析できない（${p.error}）${CREW_AGENTS_UNKNOWN}`,
    "unconfirmed.crew-manifest-bad-agents": `app.json の agents が文字列の配列ではない${CREW_AGENTS_UNKNOWN}`,
  },
};
