import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import { readStoredValue, writeStoredValue } from "./safe-storage";
import {
  isDarkTheme,
  parseThemeMode,
  THEME_STORAGE_KEY,
  type ThemeMode,
} from "./theme";

type ThemeContextValue = {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

const DARK_QUERY = "(prefers-color-scheme: dark)";

type ThemeProviderProps = {
  children: ReactNode;
};

/**
 * holds the theme choice, remembers it per device, and puts the `dark` class on the page.
 * @param props the provider props
 * @param props.children the app
 * @returns the provider element
 */
export function ThemeProvider({
  children,
}: ThemeProviderProps): React.JSX.Element {
  const [mode, setModeState] = useState<ThemeMode>(() =>
    parseThemeMode(readStoredValue(THEME_STORAGE_KEY)),
  );

  useEffect(() => {
    const query: MediaQueryList = window.matchMedia(DARK_QUERY);
    /** applies the current theme to the page */
    function apply(): void {
      document.documentElement.classList.toggle(
        "dark",
        isDarkTheme(mode, query.matches),
      );
    }
    apply();
    if (mode !== "system") {
      return undefined;
    }
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, [mode]);

  /**
   * changes the theme and remembers it.
   * @param nextMode the mode the user picked
   */
  function setMode(nextMode: ThemeMode): void {
    setModeState(nextMode);
    writeStoredValue(THEME_STORAGE_KEY, nextMode);
  }

  return <ThemeContext value={{ mode, setMode }}>{children}</ThemeContext>;
}

/**
 * reads the theme choice and its setter.
 * @returns the current mode and a function to change it
 * @throws when used outside a ThemeProvider
 */
export function useTheme(): ThemeContextValue {
  const value: ThemeContextValue | null = useContext(ThemeContext);
  if (value === null) {
    throw new Error("useTheme must be used inside a ThemeProvider");
  }
  return value;
}
