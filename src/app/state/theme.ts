import type { StoredSetting } from "./stored-setting";

/** the three theme choices in the menu */
const THEME_MODES = ["light", "dark", "system"] as const;

export type ThemeMode = (typeof THEME_MODES)[number];

/** the theme choice. index.html's no-flash script reads the same key. with nothing valid stored it is the paper look, whatever the device asks for. */
export const THEME_SETTING: StoredSetting<ThemeMode> = {
  key: "rhizai-theme",
  options: THEME_MODES,
  labels: { light: "Light", dark: "Dark", system: "System" },
  defaultValue: "light",
};

/**
 * decides whether the dark theme is showing.
 * @param mode the user's choice
 * @param systemPrefersDark whether the operating system asks for dark
 * @returns true when the app should be dark
 */
export function isDarkTheme(
  mode: ThemeMode,
  systemPrefersDark: boolean,
): boolean {
  return mode === "system" ? systemPrefersDark : mode === "dark";
}
