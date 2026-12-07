// The page's messages for React components, and the language toggle (Issue #4).
import { createContext, useContext } from "react";
import { DEFAULT_LANG, LANG_NAME, LANGS, MESSAGES } from "./index.ts";
import type { Lang, Messages } from "./types.ts";

/** The catalog of the page's language; the root provides it. */
export const MessagesContext = createContext<Messages>(MESSAGES[DEFAULT_LANG]);

export const useMessages = (): Messages => useContext(MessagesContext);

/** "Language: 日本語 | English", next to the theme toggle (same look). */
export function LangToggle({
  lang,
  onChange,
}: {
  lang: Lang;
  onChange: (lang: Lang) => void;
}) {
  const m = useMessages();
  return (
    <div className="wd-theme" role="group" aria-label={m.lang.group}>
      <span aria-hidden="true">{m.lang.label}</span>
      <span className="wd-theme-seg" data-testid="lang-toggle">
        {LANGS.map((l) => (
          <button
            key={l}
            type="button"
            lang={l}
            aria-pressed={lang === l}
            onClick={() => {
              if (lang !== l) onChange(l);
            }}
          >
            {LANG_NAME[l]}
          </button>
        ))}
      </span>
    </div>
  );
}
