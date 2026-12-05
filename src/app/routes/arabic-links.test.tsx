import { render, screen, waitFor, within } from "@testing-library/react";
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
import { FIXTURE_DICTIONARY } from "../../lib/search/fixture-dictionary";
import { AppRoutes } from "../app";
import { ArabicDisplayProvider } from "../state/arabic-display-provider";
import { READING_MODE_STORAGE_KEY } from "../state/reading-mode";
import { ReadingModeProvider } from "../state/reading-mode-provider";
import { RECENT_SEARCHES_STORAGE_KEY } from "../state/recent-searches";
import { ThemeProvider } from "../state/theme-provider";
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

// fixture: 0 كَتَبَ, 1 كُتُب, 2 كَاتِب, 3 كِتَاب. كتب is the bare spelling of both 0 and 1.
const BOOK = 3;

/**
 * serves the fixture with the book's glosses replaced, so its meaning line and notes name other words.
 * @param glosses the book's glosses
 */
function giveBookGlosses(glosses: string[]): void {
  dictionaryServer.use(
    fileHandler(
      "lemmas",
      FIXTURE_DICTIONARY.lemmas.map((lemma, position) =>
        position === BOOK ? { ...lemma, glosses } : lemma,
      ),
    ),
  );
}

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

/** @returns the entry pane, once the word has loaded */
async function entryPane(): Promise<HTMLElement> {
  await screen.findByRole("heading", { level: 1 });
  return screen.getByRole("region", { name: "Entry" });
}

describe("arabic named in a word's text", () => {
  test("a note links to the word it names, and following it opens that word", async () => {
    giveBookGlosses(["book", "verbal noun of كَتَبَ (kataba) (form I)"]);
    const user = renderAt(`/word/${BOOK}`);
    const pane = await entryPane();
    const link = await within(pane).findByRole("link", { name: "كَتَبَ" });
    expect(link).toHaveAttribute("href", "/word/0");

    await user.click(link);
    await waitFor(() =>
      expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
        "كَتَبَ",
      ),
    );
    // nothing was searched, so there is no callout and nothing is remembered
    expect(screen.getByRole("region", { name: "Entry" })).not.toHaveTextContent(
      "You searched",
    );
    expect(window.localStorage.getItem(RECENT_SEARCHES_STORAGE_KEY)).toBeNull();
  });

  test("a link can be followed with the keyboard alone", async () => {
    giveBookGlosses(["book", "verbal noun of كَتَبَ (kataba) (form I)"]);
    const user = renderAt(`/word/${BOOK}`);
    const pane = await entryPane();
    const link = await within(pane).findByRole("link", { name: "كَتَبَ" });
    link.focus();
    expect(link).toHaveFocus();
    await user.keyboard("{Enter}");
    await waitFor(() =>
      expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
        "كَتَبَ",
      ),
    );
  });

  test("the meaning line links too, and so does the arabic in it keep its face", async () => {
    giveBookGlosses(["book, see كَتَبَ"]);
    renderAt(`/word/${BOOK}`);
    const pane = await entryPane();
    const link = await within(pane).findByRole("link", { name: "كَتَبَ" });
    expect(link).toHaveAttribute("href", "/word/0");
    expect(within(link).getByText("كَتَبَ")).toHaveAttribute("lang", "ar");
  });

  test("the etymology links to the word it names", async () => {
    // the fixture's etymology for the book is "From the verb كَتَبَ (kataba)."
    const user = renderAt(`/word/${BOOK}`);
    const pane = await entryPane();
    await user.click(within(pane).getByRole("button", { name: "Etymology" }));
    const link = await within(pane).findByRole("link", { name: "كَتَبَ" });
    expect(link).toHaveAttribute("href", "/word/0");
  });

  test("a spelling several words share opens the search results", async () => {
    giveBookGlosses(["book, from كتب"]);
    const user = renderAt(`/word/${BOOK}`);
    const pane = await entryPane();
    const link = await within(pane).findByRole("link", { name: "كتب" });
    expect(link).toHaveAttribute(
      "href",
      `/search?q=${encodeURIComponent("كتب")}`,
    );

    await user.click(link);
    expect(
      await screen.findByRole("region", { name: /^Words/ }),
    ).toBeInTheDocument();
    expect(screen.getByRole("searchbox")).toHaveValue("كتب");
  });

  test("arabic that is not in the dictionary stays plain", async () => {
    giveBookGlosses(["book, not ززززز"]);
    renderAt(`/word/${BOOK}`);
    const pane = await entryPane();
    expect(await within(pane).findByText("ززززز")).toBeInTheDocument();
    expect(within(pane).queryByRole("link", { name: "ززززز" })).toBeNull();
  });

  test("a word does not link to itself", async () => {
    giveBookGlosses(["book, also كِتَاب"]);
    renderAt(`/word/${BOOK}`);
    const pane = await entryPane();
    // the heading and the meaning line both show it, so wait for the second
    await waitFor(() =>
      expect(within(pane).getAllByText("كِتَاب").length).toBeGreaterThan(1),
    );
    expect(within(pane).queryByRole("link", { name: "كِتَاب" })).toBeNull();
  });

  test("in the bare reading mode the link shows no harakat and opens the same word", async () => {
    window.localStorage.setItem(READING_MODE_STORAGE_KEY, "bare");
    giveBookGlosses(["book", "verbal noun of كَتَبَ (kataba) (form I)"]);
    renderAt(`/word/${BOOK}`);
    const pane = await entryPane();
    const link = await within(pane).findByRole("link", { name: "كتب" });
    expect(link).toHaveAttribute("href", "/word/0");
  });
});
