import type { StoredSetting } from "./stored-setting";

/** the arabic faces the user can choose */
const ARABIC_FONTS = ["noto", "amiri"] as const;

export type ArabicFont = (typeof ARABIC_FONTS)[number];

/** the arabic face. index.html's before-paint script reads the same key. */
export const ARABIC_FONT_SETTING: StoredSetting<ArabicFont> = {
  key: "rhizai-arabic-font",
  options: ARABIC_FONTS,
  labels: { noto: "Noto", amiri: "Amiri" },
  defaultValue: "noto",
};

/** the arabic text sizes the user can choose, smallest first */
const ARABIC_SIZES = ["standard", "large", "larger"] as const;

export type ArabicSizeChoice = (typeof ARABIC_SIZES)[number];

/** the arabic text size. index.html's before-paint script reads the same key. */
export const ARABIC_SIZE_SETTING: StoredSetting<ArabicSizeChoice> = {
  key: "rhizai-arabic-size",
  options: ARABIC_SIZES,
  labels: { standard: "Standard", large: "Large", larger: "Larger" },
  defaultValue: "standard",
};
