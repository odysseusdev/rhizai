import { vi } from "vitest";

type SystemThemeController = {
  /** pretends the operating system switched theme, and tells listeners */
  setSystemDark: (dark: boolean) => void;
};

/**
 * stubs `window.matchMedia` for the dark-scheme query, since jsdom has none.
 * @param initialDark whether the operating system starts out dark
 * @returns a controller to flip the operating system theme mid-test
 */
export function stubSystemTheme(initialDark: boolean): SystemThemeController {
  let dark: boolean = initialDark;
  const listeners: Set<EventListener> = new Set();
  vi.stubGlobal(
    "matchMedia",
    (query: string): Partial<MediaQueryList> => ({
      get matches(): boolean {
        return query.includes("dark") ? dark : false;
      },
      media: query,
      addEventListener: (_type: string, listener: EventListener): void => {
        listeners.add(listener);
      },
      removeEventListener: (_type: string, listener: EventListener): void => {
        listeners.delete(listener);
      },
    }),
  );
  return {
    setSystemDark(nextDark: boolean): void {
      dark = nextDark;
      for (const listener of listeners) {
        listener(new Event("change"));
      }
    },
  };
}
