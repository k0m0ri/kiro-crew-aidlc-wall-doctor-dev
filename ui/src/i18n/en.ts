// English UI catalog (Issue #4). Wording moved here from App.tsx / view.ts
// unchanged; view.ts reads its English labels from here, so the Markdown
// export and the English page stay the same text.
import type { Messages } from "./types.ts";

const plural = (n: number, one: string, many = `${one}s`) =>
  `${n} ${n === 1 ? one : many}`;

const MODULE: Record<"commonjs" | "esm", string> = {
  commonjs: "CommonJS",
  esm: "ESM",
};
const DIMENSION: Record<"module" | "test" | "typescript" | "lint", string> = {
  module: "module system (type)",
  test: "test framework",
  typescript: "TypeScript",
  lint: "lint",
};
const CREW_AGENTS_UNKNOWN =
  "so the Crew app's agent definitions cannot be identified";

export const en: Messages = {
  lang: { label: "Language:", group: "Language" },
  theme: {
    label: "Theme:",
    group: "Theme",
    standard: "Standard",
    halloween: "Halloween",
  },
  header: {
    datasetGroup: "Dataset",
    subtitleLive: (t) =>
      `Live session${t ? ` on ${t}` : ""}: barriers, approvals, treatment.`,
    subtitleImport: (n) =>
      `Recorded result for ${n}: barriers from its Live session diagnosis.`,
    subtitleCheckin: (n) =>
      `Bot check-in for ${n}: barriers from the Bot's weekly check-in.`,
    subtitleDataset: (n) =>
      `Built-in dataset: can ${n} adopt AI-DLC? To diagnose your own repository, open Live session.`,
    liveTab: (t, diagnosed) =>
      !t
        ? "Live session"
        : diagnosed
          ? `Live diagnosis: ${t}`
          : `Live session: ${t}`,
  },
  verdict: {
    adoptable: {
      label: "Adoptable",
      blurb:
        "No blocking barriers and nothing target-specific left unconfirmed.",
    },
    conditional: {
      label: "Conditional",
      blurb: "Adoptable once the listed barriers are removed and confirmed.",
    },
    "not-feasible": {
      label: "Not yet",
      blurb: "Adoption needs a rebuild of the project's rules, not a fix-up.",
    },
    undeterminable: {
      label: "Undeterminable",
      blurb: "Not enough material to judge adoption.",
    },
  },
  remediation: {
    auto: {
      label: "auto-fixable",
      meaning:
        "A Wall Doctor treatment can remove this barrier: only after you approve it, and only in a copy of the project.",
    },
    human: {
      label: "needs human judgment",
      meaning:
        "No treatment removes this barrier: a person has to decide or fix it in the project.",
    },
  },
  unconfirmedPill: {
    label: "target-specific unconfirmed",
    meaning:
      "Wall Doctor could not check this inside the repository. Confirm it by hand; until then it counts against the verdict.",
  },
  provisionalChip: "Provisional · static evaluation",
  miniBar: {
    group: "Adoption verdict summary",
    provisional: "Provisional (static)",
  },
  summary: (c) => {
    const parts = [
      `${plural(c.total, "barrier")} (${c.auto} auto, ${c.human} human)`,
    ];
    if (c.unconfirmedTarget > 0)
      parts.push(`${c.unconfirmedTarget} target-specific unconfirmed`);
    return parts.join(" · ");
  },
  hero: {
    heading: { before: "Adoption verdict for ", after: "" },
    liveHeading: { before: "Live adoption verdict for ", after: "" },
    baseline: (v, h) => `Baseline: AI-DLC ${v} / Target harness: ${h}`,
    statVerdict: "Adoption verdict",
    statBarriers: "Barriers blocking adoption",
    statAuto: "Auto-fixable",
    statHuman: "Need human work",
    decidedBy: (n) => `Decided by (${plural(n, "item")})`,
    noDrivers: "No blocking barriers and nothing target-specific unconfirmed.",
    provisional:
      "Provisional: static evaluation only. Nothing in the target was built, tested or run.",
    provisionalLive:
      "Provisional: static evaluation only. Nothing in the target was built, tested or run to reach this verdict.",
    constructionNote:
      "The verdict covers adopting AI-DLC only. Whether the project builds and its tests pass matters later, in AI-DLC's Construction phase, and is not part of the verdict.",
    constructionPointer: () =>
      "The static traces of build and test are under “Other observations” in section 5.",
    aidlcFound: (v) => `AI-DLC found in target: ${v}`,
    noAidlc: "No AI-DLC install found in the target.",
    whyRecorded: "Why this verdict (engine reasons, as recorded)",
    whyLive: "Why this verdict (engine reasons)",
    liveProvenance: (op, at, slot) =>
      `Run by the ${op} · read from the treat command's own output · diagnosed ${at}${slot ? ` · session ${slot}` : ""}`,
    byKind: "Barriers by kind",
    kindTable: {
      check: "Check",
      barriers: "Barriers",
      auto: "Auto-fixable",
      human: "Need human work",
    },
    liveNoEvidence: {
      before: "The live line carries no finding evidence. Run ",
      after: " on the patient for file and line evidence.",
    },
  },
  section: {
    blocks: {
      title: "What blocks adoption?",
      hint: "Barriers stop adoption until removed. Each shows its check id, who can fix it, and the evidence behind it.",
      liveHint:
        "Barriers from the live diagnosis, by check id and by who can fix them.",
    },
    assets: {
      title: "What happens to its assets?",
      hint: "Where each existing asset lands in AI-DLC, and which ones lose their effect on adoption.",
    },
    tried: {
      title: "What can be tried?",
      hint: "Treatments that try to remove barriers. Shown only where a treatment record exists.",
    },
    worked: {
      title: "Did it work?",
      hint: "Before | After | Δ for each value, with its source. ▲ improved, ▼ worse, ◆ changed with no clear direction, = unchanged.",
    },
    reference: {
      title: "Reference: legacy scores",
      hint: "Earlier 5-axis score and verdict ('dead project revival' premise). For reference only; the adoption verdict above is the primary judgment.",
    },
    harness: {
      title: "Harness observation (recorded experiment)",
      hint: "A rule frozen into a project's harness, the code generated afterwards measured against it by a deterministic checker, and the recorded outcome. Static: recorded outside the app, not run here, and the same for every dataset.",
    },
    live: {
      title: "Live session",
      hint: "Start the session, follow its approvals, and see the measured result.",
    },
  },
  blockers: {
    noBarriers: "No barriers found.",
    evidence: "Evidence",
    noEvidence: "No matching finding evidence in the data.",
    targetUnconfirmed: (n) => `Unconfirmed: specific to this target (${n})`,
    noTargetUnconfirmed: "None. Counted in the verdict only when present.",
    toolUnknowns: (n) => `Note: tool-side unknowns (${n})`,
    toolNote: "Unknown for every repository, so not used in the verdict.",
  },
  run: {
    "watch-add": "Bot watch registration",
    "watch-set": "Bot watch change",
    "watch-list": "Bot watch state",
    "list-checkins": "Bot check-in listing",
    "remove-import": "Delete",
    readOnly: (label) => `${label} (read-only)`,
    listingPage: (page, pages) =>
      `Bot check-in listing (read-only), page ${page}${pages !== undefined ? ` of ${pages}` : ""}`,
  },
  pinned: {
    waiting: (t) => `${t}: waiting for approval`,
    noInput: "(no input shown)",
    noDeliveryId:
      "This approval carries no delivery id this page can decide with. Decide it in the Crew chat.",
    notOffered: (r) => `Approve is not offered here: ${r}.`,
    approve: "Approve",
    reject: "Reject",
    waitingCommand: (t) => `${t}: waiting for the command…`,
    session: (t, slot) => `${t} session: ${slot}`,
    lastRead: (rows, approvals, open) =>
      ` · last read: ${rows} rows, ${approvals} approval rows (${open} open)`,
    notRead: " · not read yet",
    retry: (t) =>
      `To try again, use the same button again. The ${t} session in the Crew chat has the details.`,
  },
  reason: {
    "verdict.no-material":
      "No material to diagnose (only accompanying files such as README or LICENSE). The findings above record that absence and are not counted as barriers.",
    "verdict.rules-contradicted": (p) =>
      `The migrated rules contradict the project too often and need rebuilding before they go into memory: ${p.files
        .map(
          (f) => `${f.path} (${plural(f.count, "human-judgment C2 barrier")})`,
        )
        .join(", ")} (two or more human-judgment C2 barriers in one file).`,
    "verdict.adoptable":
      "No barriers block adoption and nothing target-specific is unconfirmed.",
    "verdict.conditional": (p) =>
      `${plural(p.total, "barrier")} block adoption (${p.auto} auto, ${p.human} human judgment) and ${plural(p.unconfirmedTarget, "target-specific item")} ${p.unconfirmedTarget === 1 ? "is" : "are"} unconfirmed. Each is listed below as work to do or something to confirm.`,
    "verdict.tool-unconfirmed": (p) =>
      `${plural(p.count, "tool-side unconfirmed item")}: ${p.count === 1 ? "a note" : "notes"} common to every repository, not used in the verdict.`,
    "verdict.provisional":
      "Provisional (not measured): judged by static probes only. The target's code, build and tests were not run, and neither was AI-DLC itself.",
    "c2.node-mismatch": (p) =>
      `(a) ${p.scope} says Node ${p.claimed}, but the project has ${p.actual}`,
    "c2.module-mismatch": (p) =>
      `(b) ${p.scope} says ${MODULE[p.claimed]}, but the project is ${MODULE[p.actual]}`,
    "c2.test-framework-mismatch": (p) =>
      `(c) ${p.scope} names ${p.claimed}, but the dependencies have ${p.used.join(", ")}`,
    "c3.missing-paths": (p) =>
      `${p.file}: ${plural(p.count, "reference")} to paths that do not exist (decide the right targets before moving it to memory)`,
    "r3.unresolved-markers": (p) =>
      `${p.file}: ${plural(p.count, "line")} with an unresolved marker in steering (an unresolved rule cannot be Mandated)`,
    "h4.mcp-command-missing": (p) =>
      `The command of MCP server "${p.server}" is not in the target repository`,
    "h4.settings-unparseable": (p) => `${p.file} cannot be parsed as JSON`,
    "a2.stack-divergence": (p) =>
      `The stack differs between units in ${plural(p.dimensions.length, "dimension")} (${p.dimensions
        .map((d) => DIMENSION[d])
        .join(", ")})`,
    "unconfirmed.unreadable-file": "The file cannot be read",
    "unconfirmed.json-unparseable": "It cannot be parsed as JSON",
    "unconfirmed.hooks-format": "The hooks format cannot be interpreted",
    "unconfirmed.uninterpretable": "It cannot be interpreted",
    "unconfirmed.hook-action": "The hook's action cannot be interpreted",
    "unconfirmed.agent-unreadable": "The agent definition file cannot be read",
    "unconfirmed.settings-unparseable":
      "It cannot be parsed as JSON (so whether it declares MCP servers cannot be read either)",
    "unconfirmed.mcp-command-unverifiable": (p) =>
      `The command of MCP server "${p.server}" is not in the target repository (it cannot be verified inside this repository)`,
    "unconfirmed.package-json-unreadable":
      "package.json exists but cannot be read or interpreted, so steering cannot be checked against the project",
    "unconfirmed.crew-manifest-unreadable": `app.json cannot be read, ${CREW_AGENTS_UNKNOWN}`,
    "unconfirmed.crew-manifest-unparseable": (p) =>
      `app.json cannot be parsed as JSON (${p.error}), ${CREW_AGENTS_UNKNOWN}`,
    "unconfirmed.crew-manifest-bad-agents": `The agents field of app.json is not an array of strings, ${CREW_AGENTS_UNKNOWN}`,
  },
};
