// The shape of a UI message catalog (Issue #4, localization Phase 1).
//
// en.ts and ja.ts are both annotated with Messages, so a key missing from
// either one (or a reason code without its text) is a type error, and
// `npm run build` fails at its typecheck step. There is no runtime fallback
// from one language to the other.
import type { ReasonCode, ReasonParams } from "../../../core/reasons.ts";
import type { AdoptionVerdictKey } from "../data/types.ts";
import type { PinnedRequest } from "../watch.ts";

export type Lang = "ja" | "en";

/** Text with one inline slot (a name or a code span) between `before` and `after`. */
export interface Around {
  before: string;
  after: string;
}

/** The text of every engine reason code (core/reasons.ts): a string, or a function of the code's parameters. */
export type ReasonCatalog = {
  [C in ReasonCode]: ReasonParams[C] extends Record<string, never>
    ? string
    : (p: ReasonParams[C]) => string;
};

export interface Messages {
  /** The language toggle in the header. */
  lang: { label: string; group: string };
  /** The theme toggle in the header. */
  theme: { label: string; group: string; standard: string; halloween: string };
  header: {
    datasetGroup: string;
    subtitleLive: (target: string | undefined) => string;
    subtitleImport: (name: string) => string;
    subtitleCheckin: (name: string) => string;
    subtitleDataset: (name: string) => string;
    /** The Live session button. */
    liveTab: (target: string | undefined, diagnosed: boolean) => string;
  };
  verdict: Record<AdoptionVerdictKey, { label: string; blurb: string }>;
  remediation: Record<"auto" | "human", { label: string; meaning: string }>;
  unconfirmedPill: { label: string; meaning: string };
  provisionalChip: string;
  miniBar: { group: string; provisional: string };
  /** One-line barrier summary (sticky bar, Markdown export). */
  summary: (c: {
    total: number;
    auto: number;
    human: number;
    unconfirmedTarget: number;
  }) => string;
  hero: {
    heading: Around;
    liveHeading: Around;
    baseline: (version: string, harness: string) => string;
    statVerdict: string;
    statBarriers: string;
    statAuto: string;
    statHuman: string;
    decidedBy: (n: number) => string;
    noDrivers: string;
    provisional: string;
    provisionalLive: string;
    constructionNote: string;
    /** Where the build/test traces are, given the title of section 5. */
    constructionPointer: (section5: string) => string;
    aidlcFound: (versions: string) => string;
    noAidlc: string;
    whyRecorded: string;
    whyLive: string;
    liveProvenance: (
      operator: string,
      diagnosedAt: string,
      slot: string | undefined,
    ) => string;
    byKind: string;
    kindTable: { check: string; barriers: string; auto: string; human: string };
    liveNoEvidence: Around;
  };
  section: {
    blocks: { title: string; hint: string; liveHint: string };
    assets: { title: string; hint: string };
    tried: { title: string; hint: string };
    worked: { title: string; hint: string };
    reference: { title: string; hint: string };
    harness: { title: string; hint: string };
    live: { title: string; hint: string };
  };
  blockers: {
    noBarriers: string;
    evidence: string;
    noEvidence: string;
    targetUnconfirmed: (n: number) => string;
    noTargetUnconfirmed: string;
    toolUnknowns: (n: number) => string;
    toolNote: string;
  };
  /** What a pinned-command run is called on the page (never in its brief). */
  run: Record<PinnedRequest["kind"], string> & {
    readOnly: (label: string) => string;
    listingPage: (page: number, pages: number | undefined) => string;
  };
  /** The approval cards of a pinned-command run. */
  pinned: {
    waiting: (title: string) => string;
    noInput: string;
    noDeliveryId: string;
    notOffered: (reason: string) => string;
    approve: string;
    reject: string;
    waitingCommand: (title: string) => string;
    session: (title: string, slot: string) => string;
    lastRead: (rows: number, approvals: number, open: number) => string;
    notRead: string;
    retry: (title: string) => string;
  };
  reason: ReasonCatalog;
}
