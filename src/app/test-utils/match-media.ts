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

type ViewportController = {
  /** pretends the window was resized, and tells listeners */
  setWidth: (nextWidth: number) => void;
};

/**
 * makes `(min-width: Nrem)` queries answer for a pretend window width, and leaves every other query to the stub already in place.
 * call it after `stubSystemTheme`, which the test setup does before each test.
 * @param initialWidth the window width in pixels
 * @returns a controller to resize the window mid-test
 */
export function stubViewportWidth(initialWidth: number): ViewportController {
  let width: number = initialWidth;
  const listeners: Set<EventListener> = new Set();
  const otherQueries: (query: string) => MediaQueryList = window.matchMedia;
  vi.stubGlobal("matchMedia", (query: string): Partial<MediaQueryList> => {
    const minimum = /\(min-width:\s*([\d.]+)rem\)/.exec(query);
    if (minimum === null) {
      return otherQueries(query);
    }
    const minimumPixels: number = Number(minimum[1]) * 16;
    return {
      get matches(): boolean {
        return width >= minimumPixels;
      },
      media: query,
      addEventListener: (_type: string, listener: EventListener): void => {
        listeners.add(listener);
      },
      removeEventListener: (_type: string, listener: EventListener): void => {
        listeners.delete(listener);
      },
    };
  });
  return {
    setWidth(nextWidth: number): void {
      width = nextWidth;
      for (const listener of listeners) {
        listener(new Event("change"));
      }
    },
  };
}
