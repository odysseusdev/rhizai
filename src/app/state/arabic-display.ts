/** the arabic faces the user can choose */
export const ARABIC_FONTS = ["noto", "amiri"] as const;

export type ArabicFont = (typeof ARABIC_FONTS)[number];

/** how each face is named in settings */
export const ARABIC_FONT_LABELS: Record<ArabicFont, string> = {
  noto: "Noto",
  amiri: "Amiri",
};

/** local storage key for the arabic face. index.html's before-paint script reads the same key. */
export const ARABIC_FONT_STORAGE_KEY = "rhizai-arabic-font";

/** the face to use when nothing valid is stored */
export const DEFAULT_ARABIC_FONT: ArabicFont = "noto";

/** the arabic text sizes the user can choose, smallest first */
export const ARABIC_SIZES = ["standard", "large", "larger"] as const;

export type ArabicSizeChoice = (typeof ARABIC_SIZES)[number];

/** how each size is named in settings */
export const ARABIC_SIZE_LABELS: Record<ArabicSizeChoice, string> = {
  standard: "Standard",
  large: "Large",
  larger: "Larger",
};

/** local storage key for the arabic text size. index.html's before-paint script reads the same key. */
export const ARABIC_SIZE_STORAGE_KEY = "rhizai-arabic-size";

/** the size to use when nothing valid is stored */
export const DEFAULT_ARABIC_SIZE: ArabicSizeChoice = "standard";

/**
 * narrows stored text to an arabic face.
 * @param value text from storage, or null
 * @returns the face, or the default when the text is missing or not a face
 */
export function parseArabicFont(value: string | null): ArabicFont {
  return ARABIC_FONTS.find((font) => font === value) ?? DEFAULT_ARABIC_FONT;
}

/**
 * narrows stored text to an arabic text size.
 * @param value text from storage, or null
 * @returns the size, or the default when the text is missing or not a size
 */
export function parseArabicSize(value: string | null): ArabicSizeChoice {
  return ARABIC_SIZES.find((size) => size === value) ?? DEFAULT_ARABIC_SIZE;
}
