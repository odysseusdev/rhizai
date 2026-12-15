import { describe, expect, test } from "vitest";
import { ARABIC_FONT_SETTING, ARABIC_SIZE_SETTING } from "./arabic-display";
import { READING_MODE_SETTING } from "./reading-mode";
import {
  parseStoredSetting,
  type StoredSetting,
  settingOptions,
} from "./stored-setting";
import { THEME_SETTING } from "./theme";
import { TRANSLITERATION_STYLE_SETTING } from "./transliteration-style";

/** every setting kept on the device, each with text that is not one of its options */
const SETTINGS: [StoredSetting<string>, string][] = [
  [THEME_SETTING, "purple"],
  [READING_MODE_SETTING, "sparkly"],
  [ARABIC_FONT_SETTING, "comic"],
  [ARABIC_SIZE_SETTING, "huge"],
  [TRANSLITERATION_STYLE_SETTING, "buckwalter"],
];

describe("stored settings", () => {
  test.each(SETTINGS)("%o parses each of its options", (setting) => {
    for (const option of setting.options) {
      expect(parseStoredSetting(setting, option)).toBe(option);
    }
  });

  test.each(SETTINGS)(
    "%o falls back to its default for nothing or unknown text",
    (setting, unknown) => {
      expect(parseStoredSetting(setting, null)).toBe(setting.defaultValue);
      expect(parseStoredSetting(setting, "")).toBe(setting.defaultValue);
      expect(parseStoredSetting(setting, unknown)).toBe(setting.defaultValue);
    },
  );

  test("the defaults are the paper look, full reading, noto at standard size and scholarly", () => {
    expect(SETTINGS.map(([setting]) => setting.defaultValue)).toEqual([
      "light",
      "full",
      "noto",
      "standard",
      "scholarly",
    ]);
  });

  test("the arabic sizes are listed smallest first", () => {
    expect(ARABIC_SIZE_SETTING.options).toEqual([
      "standard",
      "large",
      "larger",
    ]);
  });

  test("lists each option with its label, in order", () => {
    expect(settingOptions(THEME_SETTING)).toEqual([
      { value: "light", label: "Light" },
      { value: "dark", label: "Dark" },
      { value: "system", label: "System" },
    ]);
  });
});
