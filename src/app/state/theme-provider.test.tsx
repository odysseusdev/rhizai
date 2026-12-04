import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import indexHtml from "../../../index.html?raw";
import { stubSystemTheme } from "../test-utils/match-media";
import {
  DEFAULT_THEME_MODE,
  isDarkTheme,
  parseThemeMode,
  THEME_MODES,
  THEME_STORAGE_KEY,
} from "./theme";
import { ThemeProvider, useTheme } from "./theme-provider";

/**
 * a tiny consumer: shows the mode and has a button per mode.
 * @returns the test element
 */
function ThemeProbe(): React.JSX.Element {
  const { mode, setMode } = useTheme();
  return (
    <div>
      <output aria-label="current theme">{mode}</output>
      {THEME_MODES.map((option) => (
        <button key={option} type="button" onClick={() => setMode(option)}>
          {option}
        </button>
      ))}
    </div>
  );
}

/** @returns the app wrapped in a theme provider */
function renderProbe(): ReturnType<typeof render> {
  return render(
    <ThemeProvider>
      <ThemeProbe />
    </ThemeProvider>,
  );
}

const isDarkPage = (): boolean =>
  document.documentElement.classList.contains("dark");

beforeEach(() => {
  window.localStorage.clear();
  document.documentElement.classList.remove("dark");
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("pure helpers", () => {
  test("parseThemeMode accepts the three modes", () => {
    for (const mode of THEME_MODES) {
      expect(parseThemeMode(mode)).toBe(mode);
    }
  });

  test("parseThemeMode falls back to light for null and unknown text", () => {
    expect(parseThemeMode(null)).toBe(DEFAULT_THEME_MODE);
    expect(parseThemeMode("purple")).toBe("light");
  });

  test("isDarkTheme follows the system only in system mode", () => {
    expect(isDarkTheme("system", true)).toBe(true);
    expect(isDarkTheme("system", false)).toBe(false);
    expect(isDarkTheme("light", true)).toBe(false);
    expect(isDarkTheme("dark", false)).toBe(true);
  });
});

describe("ThemeProvider", () => {
  test("first visit is light, even on a dark device", () => {
    stubSystemTheme(true);
    renderProbe();
    expect(screen.getByLabelText("current theme")).toHaveTextContent("light");
    expect(isDarkPage()).toBe(false);
  });

  test("choosing system follows the device and survives a reload", async () => {
    const system = stubSystemTheme(true);
    const user = userEvent.setup();
    const first = renderProbe();
    await user.click(screen.getByRole("button", { name: "system" }));
    expect(isDarkPage()).toBe(true);
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("system");
    first.unmount();
    document.documentElement.classList.remove("dark");
    renderProbe();
    expect(screen.getByLabelText("current theme")).toHaveTextContent("system");
    expect(isDarkPage()).toBe(true);
    act(() => system.setSystemDark(false));
    expect(isDarkPage()).toBe(false);
  });

  test("the browser theme colour follows the shown theme, not the device", async () => {
    document.head.insertAdjacentHTML(
      "beforeend",
      '<meta name="theme-color" content="light-colour" data-light="light-colour" data-dark="dark-colour">',
    );
    const colour = (): string | null =>
      document
        .querySelector('meta[name="theme-color"]')
        ?.getAttribute("content") ?? null;
    stubSystemTheme(false);
    const user = userEvent.setup();
    renderProbe();
    expect(colour()).toBe("light-colour");
    await user.click(screen.getByRole("button", { name: "dark" }));
    expect(colour()).toBe("dark-colour");
    await user.click(screen.getByRole("button", { name: "light" }));
    expect(colour()).toBe("light-colour");
    document.querySelector('meta[name="theme-color"]')?.remove();
  });

  test("choosing dark applies it and survives a reload", async () => {
    stubSystemTheme(false);
    const user = userEvent.setup();
    const first = renderProbe();
    await user.click(screen.getByRole("button", { name: "dark" }));
    expect(isDarkPage()).toBe(true);
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");

    first.unmount();
    document.documentElement.classList.remove("dark");
    renderProbe();
    expect(screen.getByLabelText("current theme")).toHaveTextContent("dark");
    expect(isDarkPage()).toBe(true);
  });

  test("system mode follows the operating system while open", async () => {
    const system = stubSystemTheme(false);
    const user = userEvent.setup();
    renderProbe();
    await user.click(screen.getByRole("button", { name: "system" }));
    expect(isDarkPage()).toBe(false);
    act(() => system.setSystemDark(true));
    expect(isDarkPage()).toBe(true);
    act(() => system.setSystemDark(false));
    expect(isDarkPage()).toBe(false);
  });

  test("an explicit choice ignores the operating system", async () => {
    const system = stubSystemTheme(true);
    const user = userEvent.setup();
    renderProbe();
    await user.click(screen.getByRole("button", { name: "light" }));
    expect(isDarkPage()).toBe(false);
    act(() => system.setSystemDark(false));
    act(() => system.setSystemDark(true));
    expect(isDarkPage()).toBe(false);
  });

  test("unavailable storage still works and shows no error", async () => {
    stubSystemTheme(false);
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    const user = userEvent.setup();
    renderProbe();
    expect(screen.getByLabelText("current theme")).toHaveTextContent("light");
    await user.click(screen.getByRole("button", { name: "dark" }));
    expect(screen.getByLabelText("current theme")).toHaveTextContent("dark");
    expect(isDarkPage()).toBe(true);
  });

  test("an unknown stored value falls back to light", () => {
    stubSystemTheme(true);
    window.localStorage.setItem(THEME_STORAGE_KEY, "purple");
    renderProbe();
    expect(screen.getByLabelText("current theme")).toHaveTextContent("light");
    expect(isDarkPage()).toBe(false);
  });

  test("useTheme outside a provider says so", () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(() => render(<ThemeProbe />)).toThrow("ThemeProvider");
  });
});

describe("no-flash script in index.html", () => {
  const scriptText: string =
    /<script>([\s\S]*?)<\/script>/.exec(indexHtml)?.[1] ?? "";

  /**
   * runs the inline script the way the browser would before first paint.
   * @param stored the saved theme, or null
   * @param systemDark whether the operating system is dark
   * @returns whether the page ended up dark
   */
  function runScript(stored: string | null, systemDark: boolean): boolean {
    document.documentElement.classList.remove("dark");
    window.localStorage.clear();
    if (stored !== null) {
      window.localStorage.setItem(THEME_STORAGE_KEY, stored);
    }
    stubSystemTheme(systemDark);
    new Function(scriptText)();
    return isDarkPage();
  }

  test("uses the same storage key and values as the provider", () => {
    expect(scriptText).toContain(`"${THEME_STORAGE_KEY}"`);
    expect(scriptText).toContain('"dark"');
    expect(scriptText).toContain('"system"');
    expect(scriptText).toContain("data-dark");
    expect(scriptText).toContain("data-light");
  });

  test("agrees with the provider's rules", () => {
    for (const stored of [...THEME_MODES, "purple", null]) {
      for (const systemDark of [true, false]) {
        const expected: boolean = isDarkTheme(
          parseThemeMode(stored),
          systemDark,
        );
        expect(
          runScript(stored, systemDark),
          `${stored} / system dark ${systemDark}`,
        ).toBe(expected);
      }
    }
  });

  test("falls back to light when storage throws", () => {
    stubSystemTheme(true);
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    document.documentElement.classList.remove("dark");
    new Function(scriptText)();
    expect(isDarkPage()).toBe(false);
  });
});
