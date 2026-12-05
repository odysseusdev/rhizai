import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  test,
} from "vitest";
import { AppRoutes } from "../app";
import { ArabicDisplayProvider } from "../state/arabic-display-provider";
import { ReadingModeProvider } from "../state/reading-mode-provider";
import { RECENT_SEARCHES_STORAGE_KEY } from "../state/recent-searches";
import { ThemeProvider } from "../state/theme-provider";
import { TransliterationStyleProvider } from "../state/transliteration-style-provider";
import {
  dictionaryServer,
  resetRequestCounts,
} from "../test-utils/dictionary-server";
import { DictionaryProviders } from "../test-utils/dictionary-wrapper";

beforeAll(() => dictionaryServer.listen({ onUnhandledFrame: "error" }));
afterEach(() => dictionaryServer.resetHandlers());
afterAll(() => dictionaryServer.close());
beforeEach(() => {
  resetRequestCounts();
  window.localStorage.clear();
});

/**
 * renders the screens at an address with the fixture dictionary behind them.
 * @param path the address to start on
 * @returns a user to click with
 */
function renderAt(path: string): ReturnType<typeof userEvent.setup> {
  render(
    <MemoryRouter initialEntries={[path]}>
      <DictionaryProviders>
        <ThemeProvider>
          <ArabicDisplayProvider>
            <TransliterationStyleProvider>
              <ReadingModeProvider>
                <AppRoutes />
              </ReadingModeProvider>
            </TransliterationStyleProvider>
          </ArabicDisplayProvider>
        </ThemeProvider>
      </DictionaryProviders>
    </MemoryRouter>,
  );
  return userEvent.setup();
}

/** @returns the searches kept in storage, newest first */
function storedSearches(): unknown {
  const stored: string | null = window.localStorage.getItem(
    RECENT_SEARCHES_STORAGE_KEY,
  );
  return stored === null ? null : JSON.parse(stored);
}

describe("recording a search when an entry opens", () => {
  test("opening a result from a search records the search", async () => {
    const user = renderAt(`/search?q=${encodeURIComponent("كتب")}`);
    await user.click(await screen.findByRole("link", { name: /to write/ }));
    await screen.findByRole("heading", { level: 1 });
    expect(storedSearches()).toEqual(["كتب"]);
  });

  test("an entry opened from the address with its search text records it", async () => {
    renderAt(`/word/0?q=${encodeURIComponent("kataba")}`);
    await screen.findByRole("heading", { level: 1 });
    expect(storedSearches()).toEqual(["kataba"]);
  });

  test("an entry opened with no search text records nothing", async () => {
    renderAt("/word/0");
    await screen.findByRole("heading", { level: 1 });
    expect(storedSearches()).toBeNull();
  });

  test("a root and a pattern opened from a search record it too", async () => {
    renderAt(`/root/0?q=${encodeURIComponent("كتب")}`);
    await screen.findByRole("heading", { level: 1 });
    expect(storedSearches()).toEqual(["كتب"]);
  });

  test("an address with no entry records nothing, even with search text", async () => {
    renderAt(`/word/999?q=${encodeURIComponent("كتب")}`);
    await screen.findByText("We couldn't find that entry");
    expect(storedSearches()).toBeNull();
  });

  test("typing without opening a result records nothing", async () => {
    renderAt(`/search?q=${encodeURIComponent("كتب")}`);
    await screen.findByText(/results? for/);
    expect(storedSearches()).toBeNull();
  });

  test("opening the same search again does not duplicate it", async () => {
    const path = `/word/0?q=${encodeURIComponent("كتب")}`;
    renderAt(path);
    await screen.findByRole("heading", { level: 1 });
    // a second visit, as a reload or the back button would make
    render(
      <MemoryRouter initialEntries={[path]}>
        <DictionaryProviders>
          <ThemeProvider>
            <ArabicDisplayProvider>
              <TransliterationStyleProvider>
                <ReadingModeProvider>
                  <AppRoutes />
                </ReadingModeProvider>
              </TransliterationStyleProvider>
            </ArabicDisplayProvider>
          </ThemeProvider>
        </DictionaryProviders>
      </MemoryRouter>,
    );
    await screen.findAllByRole("heading", { level: 1 });
    expect(storedSearches()).toEqual(["كتب"]);
  });
});
