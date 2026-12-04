/** the three theme choices in the menu */
export const THEME_MODES = ["light", "dark", "system"] as const;

export type ThemeMode = (typeof THEME_MODES)[number];

/** how each theme is named in the menu */
export const THEME_LABELS: Record<ThemeMode, string> = {
  light: "Light",
  dark: "Dark",
  system: "System",
};

/** local storage key for the theme choice. index.html's no-flash script reads the same key. */
export const THEME_STORAGE_KEY = "rhizai-theme";

/** the theme to use when nothing valid is stored: the paper look, whatever the device asks for */
export const DEFAULT_THEME_MODE: ThemeMode = "light";

/**
 * narrows stored text to a theme mode.
 * @param value text from storage, or null
 * @returns the mode, or the default when the text is missing or not a mode
 */
export function parseThemeMode(value: string | null): ThemeMode {
  return THEME_MODES.find((mode) => mode === value) ?? DEFAULT_THEME_MODE;
}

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
