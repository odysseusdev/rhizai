import { render, screen, within } from "@testing-library/react";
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
import { FIXTURE_DICTIONARY } from "../../lib/search/fixture-dictionary";
import { AppRoutes } from "../app";
import { ArabicDisplayProvider } from "../state/arabic-display-provider";
import { READING_MODE_STORAGE_KEY } from "../state/reading-mode";
import { ReadingModeProvider } from "../state/reading-mode-provider";
import { ThemeProvider } from "../state/theme-provider";
import { TRANSLITERATION_STYLE_STORAGE_KEY } from "../state/transliteration-style";
import { TransliterationStyleProvider } from "../state/transliteration-style-provider";
import {
  dictionaryServer,
  fileHandler,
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

// fixture: 2 كَاتِب (kātib), 3 كِتَاب (kitāb), root 0 ك ت ب
const WRITER = 2;
const BOOK = 3;

/**
 * renders the screens at an address with the fixture dictionary behind them.
 * @param path the address to start on
 */
function renderAt(path: string): void {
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
}

/** @returns the entry pane, once the entry has loaded */
async function entryPane(): Promise<HTMLElement> {
  await screen.findByRole("heading", { level: 1 });
  return screen.getByRole("region", { name: "Entry" });
}

/** saves the simple style before the page opens */
function chooseSimple(): void {
  window.localStorage.setItem(TRANSLITERATION_STYLE_STORAGE_KEY, "simple");
}

describe("transliteration style on the screens", () => {
  test("scholarly is the default: a word shows as the data holds it", async () => {
    renderAt(`/word/${BOOK}`);
    const pane = await entryPane();
    expect(pane).toHaveTextContent("kitāb");
    expect(pane).not.toHaveTextContent("kitaab");
  });

  test("simple: the word header shows the doubled vowel", async () => {
    chooseSimple();
    renderAt(`/word/${BOOK}`);
    const pane = await entryPane();
    expect(within(pane).getByText("kitaab")).toBeInTheDocument();
  });

  test("simple: screen readers get the scholarly text, not the simple one", async () => {
    chooseSimple();
    renderAt(`/word/${BOOK}`);
    const pane = await entryPane();
    const visible = within(pane).getByText("kitaab");
    expect(visible).toHaveAttribute("aria-hidden", "true");
    const spoken = within(pane).getByText("kitāb");
    expect(spoken).toHaveClass("sr-only");
    expect(spoken).not.toHaveAttribute("aria-hidden");
  });

  test("simple: the rows in a root's list use it", async () => {
    chooseSimple();
    renderAt("/root/0");
    await entryPane();
    const writer = screen.getByRole("link", { name: /writer/ });
    expect(writer).toHaveTextContent("kaatib");
  });

  test("simple: a root's latin letters use it", async () => {
    chooseSimple();
    dictionaryServer.use(
      fileHandler(
        "roots",
        FIXTURE_DICTIONARY.roots.map((root, position) =>
          position === 0 ? { ...root, letters: "ع ل م" } : root,
        ),
      ),
    );
    renderAt("/root/0");
    const pane = await entryPane();
    expect(pane).toHaveTextContent("3-l-m");
  });

  test("simple: result rows use it", async () => {
    chooseSimple();
    renderAt(`/search?q=${encodeURIComponent("writer")}`);
    const row = await screen.findByRole("link", { name: /writer/ });
    expect(row).toHaveTextContent("kaatib");
  });

  test("the reading mode still decides whether any shows", async () => {
    chooseSimple();
    window.localStorage.setItem(READING_MODE_STORAGE_KEY, "vowels");
    renderAt(`/word/${WRITER}`);
    const pane = await entryPane();
    expect(pane).not.toHaveTextContent("kaatib");
    expect(pane).not.toHaveTextContent("kātib");
  });
});
