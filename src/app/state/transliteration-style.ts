import type { StoredSetting } from "./stored-setting";

/** the transliteration styles the user can choose */
const TRANSLITERATION_STYLES = ["scholarly", "simple"] as const;

export type TransliterationStyle = (typeof TRANSLITERATION_STYLES)[number];

/** the transliteration style. each is named in settings by an example of itself. */
export const TRANSLITERATION_STYLE_SETTING: StoredSetting<TransliterationStyle> =
  {
    key: "rhizai-transliteration-style",
    options: TRANSLITERATION_STYLES,
    labels: { scholarly: "kātib", simple: "kaatib" },
    defaultValue: "scholarly",
  };
