/** the transliteration styles the user can choose */
export const TRANSLITERATION_STYLES = ["scholarly", "simple"] as const;

export type TransliterationStyle = (typeof TRANSLITERATION_STYLES)[number];

/** how each style is named in settings: by an example of itself */
export const TRANSLITERATION_STYLE_LABELS: Record<
  TransliterationStyle,
  string
> = {
  scholarly: "kātib",
  simple: "kaatib",
};

/** local storage key for the transliteration style */
export const TRANSLITERATION_STYLE_STORAGE_KEY = "rhizai-transliteration-style";

/** the style to use when nothing valid is stored */
export const DEFAULT_TRANSLITERATION_STYLE: TransliterationStyle = "scholarly";

/**
 * narrows stored text to a transliteration style.
 * @param value text from storage, or null
 * @returns the style, or the default when the text is missing or not a style
 */
export function parseTransliterationStyle(
  value: string | null,
): TransliterationStyle {
  return (
    TRANSLITERATION_STYLES.find((style) => style === value) ??
    DEFAULT_TRANSLITERATION_STYLE
  );
}
