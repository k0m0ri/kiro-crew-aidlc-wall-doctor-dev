// The UI message catalogs and the page's language choice (Issue #4).
//
// Localization happens at rendering only: stored results and the agent briefs
// stay language-neutral or canonical English. No brief builder imports this
// module (i18n.test.ts checks it).
import type { ShownReason } from "../../../core/reasons.ts";
import { en } from "./en.ts";
import { ja } from "./ja.ts";
import type { Lang, Messages } from "./types.ts";

export type { Lang, Messages } from "./types.ts";
export { en } from "./en.ts";
export { ja } from "./ja.ts";

export const LANGS: readonly Lang[] = ["ja", "en"];
export const MESSAGES: Record<Lang, Messages> = { ja, en };
/** This development line opens in Japanese. */
export const DEFAULT_LANG: Lang = "ja";
/** The toggle's option names, each in its own language (the same in every catalog). */
export const LANG_NAME: Record<Lang, string> = { ja: "日本語", en: "English" };

export const LANG_STORE_KEY = "kiro-crew-aidlc-wall-doctor.lang.v1";

export interface LangStore {
  load(): Lang;
  save(l: Lang): void;
}

/** A stored choice, or the default for anything that is not one. */
export function parseLang(raw: unknown): Lang {
  if (typeof raw !== "string") return DEFAULT_LANG;
  try {
    const v: unknown = JSON.parse(raw);
    return v === "ja" || v === "en" ? v : DEFAULT_LANG;
  } catch {
    return DEFAULT_LANG;
  }
}

/** A store over a Web Storage object; every failure degrades to "the choice lives for this mount only". */
export function storageLangStore(
  storage: Pick<Storage, "getItem" | "setItem"> | null,
  key = LANG_STORE_KEY,
): LangStore {
  return {
    load() {
      try {
        return parseLang(storage?.getItem(key) ?? null);
      } catch {
        return DEFAULT_LANG;
      }
    },
    save(l) {
      try {
        storage?.setItem(key, JSON.stringify(l));
      } catch {
        // storage full or blocked: the choice lives for this mount only
      }
    },
  };
}

/**
 * A reason in the catalog's language. Every code has an entry (Messages
 * types it), so nothing falls back to another language; the prose of an
 * older @1 record is shown as it was recorded.
 */
export function reasonLine(m: Messages, r: ShownReason): string {
  if (r.code === "recorded-text") return r.params.text;
  const entry = m.reason[r.code] as string | ((p: unknown) => string);
  return typeof entry === "string" ? entry : entry(r.params);
}
