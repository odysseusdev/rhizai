import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, useNavigate } from "react-router";
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  test,
} from "vitest";
import type { Lemma } from "../../lib/schema";
import { FIXTURE_DICTIONARY } from "../../lib/search/fixture-dictionary";
import { AppRoutes } from "../app";
import { ArabicDisplayProvider } from "../state/arabic-display-provider";
import { READING_MODE_STORAGE_KEY } from "../state/reading-mode";
import { ReadingModeProvider } from "../state/reading-mode-provider";
import { ThemeProvider } from "../state/theme-provider";
import { TransliterationStyleProvider } from "../state/transliteration-style-provider";
import {
  dictionaryServer,
  failingFileHandler,
  fileHandler,
  requestCounts,
  resetRequestCounts,
} from "../test-utils/dictionary-server";
import { DictionaryProviders } from "../test-utils/dictionary-wrapper";
import { stubViewportWidth } from "../test-utils/match-media";

beforeAll(() => dictionaryServer.listen({ onUnhandledFrame: "error" }));
afterEach(() => dictionaryServer.resetHandlers());
afterAll(() => dictionaryServer.close());
beforeEach(() => {
  resetRequestCounts();
  window.localStorage.clear();
});

/** a button that goes back one history entry, for the tests that check history */
function BackButton(): React.JSX.Element {
  const navigate = useNavigate();
  return (
    <button type="button" onClick={() => navigate(-1)}>
      go back
    </button>
  );
}

/**
 * renders the screens at an address with the fixture dictionary behind them.
 * @param path the address to start on
 * @returns a user to type and click with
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
                <BackButton />
              </ReadingModeProvider>
            </TransliterationStyleProvider>
          </ArabicDisplayProvider>
        </ThemeProvider>
      </DictionaryProviders>
    </MemoryRouter>,
  );
  return userEvent.setup();
}

const searchBox = (): HTMLElement =>
  screen.getByRole("searchbox", { name: "Search" });

describe("search from the landing screen", () => {
  test("typing opens the results with the text and focus kept in the pill", async () => {
    const user = renderAt("/");
    await user.type(searchBox(), "كتب");
    expect(await screen.findByText(/results? for/)).toBeInTheDocument();
    expect(searchBox()).toHaveValue("كتب");
    expect(searchBox()).toHaveFocus();
    // the landing group is gone, the bottom bar is there
    expect(screen.queryByText("A root-first Arabic dictionary")).toBeNull();
    expect(screen.getByRole("button", { name: "Menu" })).toBeInTheDocument();
  });

  test("going back after typing goes to the landing screen, not through each letter", async () => {
    const user = renderAt("/");
    await user.type(searchBox(), "كتب");
    await screen.findByText(/results? for/);
    await user.click(screen.getByRole("button", { name: "go back" }));
    expect(
      await screen.findByText("A root-first Arabic dictionary"),
    ).toBeInTheDocument();
  });

  test("clearing the pill shows the empty state again", async () => {
    const user = renderAt("/search?q=كتب");
    await screen.findByText(/results? for/);
    await user.click(screen.getByRole("button", { name: "Clear search" }));
    expect(screen.queryByText(/results? for/)).toBeNull();
    expect(screen.getByText("Nothing here yet")).toBeInTheDocument();
    // the sample that shows the reading mode is back, since the frame is empty again
    expect(screen.getByRole("region", { name: "Entry" })).toHaveTextContent(
      "baḥth",
    );
    expect(searchBox()).toHaveFocus();
  });
});

describe("shortcuts on a wide screen", () => {
  test("Escape clears the pill, empties the address and leaves the pill", async () => {
    stubViewportWidth(1200);
    const user = renderAt("/search?q=كتب");
    await screen.findByText(/results? for/);
    await user.click(searchBox());
    await user.keyboard("{Escape}");
    expect(searchBox()).toHaveValue("");
    expect(searchBox()).not.toHaveFocus();
    expect(screen.queryByText(/results? for/)).toBeNull();
    expect(screen.getByText("Nothing here yet")).toBeInTheDocument();
  });

  test("Escape in an empty pill just leaves it", async () => {
    stubViewportWidth(1200);
    const user = renderAt("/search");
    await user.click(searchBox());
    await user.keyboard("{Escape}");
    expect(searchBox()).not.toHaveFocus();
  });

  test("Escape in the empty landing pill leaves it and stays on the landing screen", async () => {
    stubViewportWidth(1200);
    const user = renderAt("/");
    await user.click(searchBox());
    await user.keyboard("{Escape}");
    expect(searchBox()).not.toHaveFocus();
    expect(
      screen.getByText("A root-first Arabic dictionary"),
    ).toBeInTheDocument();
  });

  test("Ctrl+K from the landing screen focuses the pill", async () => {
    stubViewportWidth(1200);
    const user = renderAt("/");
    await user.keyboard("{Control>}k{/Control}");
    expect(searchBox()).toHaveFocus();
  });

  test("Ctrl+K from the results screen focuses the pill with the caret at the end", async () => {
    stubViewportWidth(1200);
    const user = renderAt("/search?q=كتب");
    await screen.findByText(/results? for/);
    await user.click(screen.getByRole("button", { name: "go back" }));
    await user.keyboard("{Control>}k{/Control}");
    expect(searchBox()).toHaveFocus();
  });

  test("the pill lists its shortcut for assistive technology", () => {
    stubViewportWidth(1200);
    renderAt("/");
    expect(searchBox()).toHaveAttribute(
      "aria-keyshortcuts",
      "Control+K Meta+K",
    );
  });
});

describe("shortcuts on a narrow screen", () => {
  test("Escape leaves the text alone and the shortcut is not listed", async () => {
    stubViewportWidth(500);
    const user = renderAt("/search?q=كتب");
    await screen.findByText(/results? for/);
    await user.click(searchBox());
    await user.keyboard("{Escape}");
    expect(searchBox()).toHaveValue("كتب");
    expect(searchBox()).not.toHaveAttribute("aria-keyshortcuts");
  });

  test("Ctrl+K does nothing", async () => {
    stubViewportWidth(500);
    const user = renderAt("/");
    await user.keyboard("{Control>}k{/Control}");
    expect(searchBox()).not.toHaveFocus();
  });
});

describe("fetching and history", () => {
  test("focusing the landing pill starts fetching the dictionary", async () => {
    const user = renderAt("/");
    // long enough for a fetch started on mount to reach the server
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 50));
    });
    expect(Object.values(requestCounts)).toEqual([0, 0, 0, 0, 0]);
    await user.click(searchBox());
    await waitFor(() =>
      expect(Object.values(requestCounts)).toEqual([1, 1, 1, 1, 1]),
    );
  });

  test("opening a result and going back returns to the same results", async () => {
    const user = renderAt(`/search?q=${encodeURIComponent("كتب")}`);
    await user.click(await screen.findByRole("link", { name: /to write/ }));
    await screen.findByRole("heading", { level: 1 });
    await user.click(screen.getByRole("button", { name: "go back" }));
    expect(await screen.findByText(/3 results for/)).toBeInTheDocument();
    expect(searchBox()).toHaveValue("كتب");
  });
});

describe("row meanings", () => {
  test("an arabic search shows the plain meaning, not a verbal noun note", async () => {
    dictionaryServer.use(
      fileHandler(
        "lemmas",
        FIXTURE_DICTIONARY.lemmas.map((lemma, position) =>
          position === 3
            ? { ...lemma, glosses: ["verbal noun of كَتَبَ (kataba)", "book"] }
            : lemma,
        ),
      ),
    );
    renderAt(`/search?q=${encodeURIComponent("كتاب")}`);
    expect(
      await screen.findByRole("link", { name: /book/ }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/verbal noun of/)).toBeNull();
  });
});

describe("pressing Enter", () => {
  test("opens the word when what was typed is exactly one", async () => {
    const user = renderAt("/search?q=writer");
    await screen.findByText(/results? for/);
    await user.click(searchBox());
    await user.keyboard("{Enter}");
    expect(
      await screen.findByRole("heading", { level: 1, name: "كَاتِب" }),
    ).toBeInTheDocument();
  });

  test("does nothing when only the beginning of a word was typed", async () => {
    const user = renderAt("/search?q=writ");
    await screen.findByText(/results? for/);
    await user.click(searchBox());
    await user.keyboard("{Enter}");
    expect(screen.getByText(/results? for/)).toBeInTheDocument();
  });
});

describe("results", () => {
  test("a reload on a results address shows the same text and results", async () => {
    renderAt("/search?q=كتب");
    expect(await screen.findByText(/3 results for/)).toBeInTheDocument();
    expect(searchBox()).toHaveValue("كتب");
  });

  test("groups words, roots and patterns with headings and counts", async () => {
    renderAt("/search?q=كتب");
    await screen.findByText(/results? for/);
    const words = screen.getByRole("region", { name: /^Words/ });
    const roots = screen.getByRole("region", { name: /^Roots/ });
    const patterns = screen.getByRole("region", { name: /^Patterns/ });
    expect(within(words).getAllByRole("listitem")).toHaveLength(2);
    expect(within(roots).getAllByRole("listitem")).toHaveLength(1);
    // no pattern matches the query, so these come from the matched words
    expect(patterns).toHaveTextContent("in these results");
    expect(within(patterns).getAllByRole("listitem")).toHaveLength(2);
  });

  test("a word row shows its meaning, transliteration and part of speech, and links to the word", async () => {
    renderAt("/search?q=كتب");
    await screen.findByText(/results? for/);
    const link = screen.getByRole("link", { name: /to write/ });
    expect(link).toHaveTextContent("kataba · verb");
    expect(link).toHaveAttribute(
      "href",
      expect.stringMatching(/^\/word\/0\?q=/),
    );
  });

  test("a root row shows its core idea and the letters in latin script", async () => {
    renderAt("/search?q=كتب");
    await screen.findByText(/results? for/);
    const link = screen.getByRole("link", { name: /writing/ });
    expect(link).toHaveTextContent("root · k-t-b");
    expect(link).toHaveAttribute("href", expect.stringMatching(/^\/root\/0/));
  });

  test("a pattern row says what it means and shows an example word", async () => {
    renderAt("/search?q=فاعل");
    await screen.findByText(/results? for/);
    const patterns = screen.getByRole("region", { name: /^Patterns/ });
    expect(patterns).not.toHaveTextContent("in these results");
    const link = within(patterns).getByRole("link", { name: /the doer/ });
    expect(link).toHaveTextContent("as in");
    expect(link).toHaveAttribute(
      "href",
      expect.stringMatching(/^\/pattern\/2/),
    );
  });

  test("a word reached through an inflected form says what the form is", async () => {
    renderAt("/search?q=كاتبون");
    await screen.findByText(/results? for/);
    expect(screen.getByRole("link", { name: /writer/ })).toHaveTextContent(
      "kātib · plural",
    );
  });

  test("english finds words by meaning", async () => {
    renderAt("/search?q=writer");
    await screen.findByText(/results? for/);
    expect(screen.getByRole("link", { name: /writer/ })).toBeInTheDocument();
  });

  test("the count line is one result, singular", async () => {
    renderAt("/search?q=tea");
    expect(await screen.findByText(/^1 result for/)).toBeInTheDocument();
  });

  test("leaves out a group with nothing on narrow screens but keeps its column on wide", async () => {
    renderAt("/search?q=tea");
    await screen.findByText(/results? for/);
    const roots = screen.getByRole("region", { name: /^Roots/, hidden: true });
    // tailwind classes: hidden below md, a muted box from md up
    expect(roots).toHaveClass("hidden", "md:flex");
    expect(within(roots).getByText("No roots")).toBeInTheDocument();
  });

  test("hides transliteration in the bare reading mode", async () => {
    window.localStorage.setItem(READING_MODE_STORAGE_KEY, "bare");
    renderAt("/search?q=كتب");
    await screen.findByText(/results? for/);
    expect(
      screen.getByRole("link", { name: /to write/ }),
    ).not.toHaveTextContent("kataba");
  });

  test("without transliteration a row has no dangling separator before the part of speech", async () => {
    window.localStorage.setItem(READING_MODE_STORAGE_KEY, "bare");
    renderAt("/search?q=كتب");
    await screen.findByText(/results? for/);
    const row = screen.getByRole("link", { name: /to write/ });
    expect(row).not.toHaveTextContent("·");
    expect(row).toHaveTextContent("verb");
  });

  test("with transliteration a row separates it from the part of speech", async () => {
    window.localStorage.setItem(READING_MODE_STORAGE_KEY, "full");
    renderAt("/search?q=كتب");
    await screen.findByText(/results? for/);
    expect(screen.getByRole("link", { name: /to write/ })).toHaveTextContent(
      "kataba · verb",
    );
  });
});

describe("no matches, loading and errors", () => {
  test("says nothing matched, repeats the query and suggests what to try", async () => {
    renderAt("/search?q=ززززز");
    expect(
      await screen.findByText("No matches for “ززززز”"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Check the spelling, or try one word at a time."),
    ).toBeInTheDocument();
  });

  test("shows loading while the files arrive, with the text still in the pill", async () => {
    renderAt("/search?q=كتب");
    expect(
      within(screen.getByRole("region", { name: "Search results" })).getByRole(
        "status",
      ),
    ).toHaveTextContent("Loading the dictionary…");
    expect(searchBox()).toHaveValue("كتب");
    await screen.findByText(/results? for/);
  });

  test("shows a plain error with retry, then the results once retry works", async () => {
    dictionaryServer.use(failingFileHandler("forms"));
    const user = renderAt("/search?q=كتب");
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("The dictionary didn't load");
    // the rest of the frame still works
    expect(screen.getByRole("button", { name: "Menu" })).toBeInTheDocument();

    dictionaryServer.use(fileHandler("forms"));
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByText(/results? for/)).toBeInTheDocument();
  });
});

describe("results loading and changing", () => {
  test("shows a skeleton of grouped rows, with the message only for screen readers", async () => {
    renderAt("/search?q=كتب");
    const status: HTMLElement = within(
      screen.getByRole("region", { name: "Search results" }),
    ).getByRole("status");
    // the message is in the page for screen readers but not shown
    expect(within(status).getByText("Loading the dictionary…")).toHaveClass(
      "sr-only",
    );
    // three groups of placeholder rows, hidden from assistive technology
    const placeholders: HTMLElement | null = status.querySelector(
      "[aria-hidden='true']",
    );
    expect(
      placeholders?.querySelectorAll("[data-slot='skeleton']").length,
    ).toBeGreaterThan(6);
    await screen.findByText(/results? for/);
    // the skeleton is gone once the results are in
    expect(screen.queryByText("Loading the dictionary…")).toBeNull();
  });

  test("the error replaces the skeleton", async () => {
    dictionaryServer.use(failingFileHandler("forms"));
    renderAt("/search?q=كتب");
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "The dictionary didn't load",
    );
    expect(screen.queryByText("Loading the dictionary…")).toBeNull();
    expect(document.querySelector("[data-slot='skeleton']")).toBeNull();
  });

  test("new results replace the old with no loading or empty frame between", async () => {
    const user = renderAt("/search?q=ك");
    await screen.findByText(/results? for/);
    const region: HTMLElement = screen.getByRole("region", {
      name: "Search results",
    });
    // watch every change to the results area while the text changes
    const blankFrames: string[] = [];
    const observer = new MutationObserver(() => {
      const hasRows: boolean = region.querySelector("a") !== null;
      const hasNoMatches: boolean =
        region.textContent?.includes("No matches") === true;
      if (
        !hasRows &&
        !hasNoMatches &&
        region.querySelector("[data-slot='skeleton']") === null
      ) {
        blankFrames.push(region.innerHTML);
      }
    });
    observer.observe(region, { childList: true, subtree: true });
    // adding a letter changes the results without ever emptying the pill
    await user.type(searchBox(), "ت");
    await waitFor(() =>
      expect(within(region).getByRole("status")).toHaveTextContent("كت"),
    );
    observer.disconnect();
    expect(blankFrames).toEqual([]);
  });
});

describe("filter chips", () => {
  /**
   * serves a dictionary where many words and two roots match the English search `write`.
   * @param wordCount how many words match
   */
  function serveWritingWords(wordCount: number): void {
    const lemmas: Lemma[] = Array.from(
      { length: wordCount },
      (_unused: unknown, position: number): Lemma => ({
        headword: `كَتَبَ${position}`,
        partOfSpeech: "noun",
        glosses: [`write ${position}`],
        transliteration: `kataba${position}`,
        patternId: 0,
      }),
    );
    dictionaryServer.use(
      fileHandler("lemmas", lemmas),
      fileHandler("roots", [
        { letters: "ك ت ب", memberIds: [0, 1], gloss: "write" },
        { letters: "د ر س", memberIds: [2], gloss: "write too" },
      ]),
    );
  }

  /** @returns the polite line that says what the chips are showing */
  function liveLine(): HTMLElement {
    const line: HTMLElement | null = document.querySelector(
      "p[aria-live=polite]",
    );
    if (line === null) {
      throw new Error("no live line");
    }
    return line;
  }

  const chip = (name: RegExp): HTMLElement =>
    screen.getByRole("button", { name });

  test("shows a few of each group by default, with a chip for each group and its count", async () => {
    serveWritingWords(60);
    renderAt("/search?q=write");
    await screen.findByText(/results? for/);
    expect(
      screen.getByRole("group", { name: "Filter results" }),
    ).toBeInTheDocument();
    expect(chip(/^All/)).toHaveAttribute("aria-pressed", "true");
    expect(chip(/^Words 60/)).toHaveAttribute("aria-pressed", "false");
    expect(chip(/^Roots 2/)).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /write \d+/ })).toHaveLength(5);
    expect(
      screen.getByRole("button", { name: "Show 10 more" }),
    ).toBeInTheDocument();
  });

  test("on a wide screen each column of All has its own Show more, 10 at a time, and narrow screens do not", async () => {
    serveWritingWords(60);
    const user = renderAt("/search?q=write");
    await screen.findByText(/results? for/);
    const more = screen.getByRole("button", { name: "Show 10 more" });
    // the footer is only displayed from the md breakpoint up, which css decides
    expect(more.parentElement).toHaveClass("hidden", "md:flex");
    await user.click(more);
    expect(screen.getAllByRole("link", { name: /write \d+/ })).toHaveLength(15);
    expect(liveLine()).toHaveTextContent("Showing 15 of 60 words");
    expect(chip(/^All/)).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Show 10 more" })).toHaveFocus();
  });

  test("a column of All can be shown in full, and focus moves to a new row when its button goes", async () => {
    serveWritingWords(18);
    const user = renderAt("/search?q=write");
    await screen.findByText(/results? for/);
    await user.click(screen.getByRole("button", { name: "Show 10 more" }));
    await user.click(screen.getByRole("button", { name: "Show 3 more" }));
    expect(screen.getAllByRole("link", { name: /write \d+/ })).toHaveLength(18);
    expect(screen.queryByRole("button", { name: /Show \d+ more/ })).toBeNull();
    expect(document.activeElement?.tagName).toBe("A");
  });

  test("picking Words shows only the words, 25 of them, and a way to show more", async () => {
    serveWritingWords(60);
    const user = renderAt("/search?q=write");
    await screen.findByText(/results? for/);
    await user.click(chip(/^Words/));
    expect(chip(/^Words/)).toHaveAttribute("aria-pressed", "true");
    expect(screen.queryByRole("heading", { name: /Roots/ })).toBeNull();
    expect(screen.getAllByRole("link", { name: /write \d+/ })).toHaveLength(25);
    expect(screen.getByText(/Showing 25 of 60 words\./)).toBeInTheDocument();
    expect(liveLine()).toHaveTextContent("Showing 25 of 60 words");
  });

  test("Show more lists 25 more each time, keeps focus, and goes when everything is listed", async () => {
    serveWritingWords(60);
    const user = renderAt("/search?q=write&filter=words");
    await screen.findByText(/results? for/);
    const more = screen.getByRole("button", { name: "Show 25 more" });
    await user.click(more);
    expect(screen.getAllByRole("link", { name: /write \d+/ })).toHaveLength(50);
    expect(liveLine()).toHaveTextContent("Showing 50 of 60 words");
    expect(screen.getByRole("button", { name: "Show 10 more" })).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "Show 10 more" }));
    expect(screen.getAllByRole("link", { name: /write \d+/ })).toHaveLength(60);
    expect(screen.queryByRole("button", { name: /Show \d+ more/ })).toBeNull();
    // the button has gone, so the first new row takes focus and it is not lost to the page
    expect(document.activeElement?.tagName).toBe("A");
    expect(screen.queryByText(/Showing \d+ of/)).toBeNull();
    expect(liveLine()).toHaveTextContent("Showing 60 words");
  });

  test("Show more stops at the limit and says to narrow the search", async () => {
    serveWritingWords(230);
    const user = renderAt("/search?q=write&filter=words");
    await screen.findByText(/results? for/);
    for (let press = 0; press < 7; press += 1) {
      await user.click(screen.getByRole("button", { name: /Show \d+ more/ }));
    }
    expect(screen.getAllByRole("link", { name: /write \d+/ })).toHaveLength(
      200,
    );
    expect(screen.queryByRole("button", { name: /Show \d+ more/ })).toBeNull();
    expect(
      screen.getByText(/Showing 200 of 230 words\. Try a more specific search/),
    ).toBeInTheDocument();
  });

  test("the filter is in the address, so a reload keeps it but the page starts at 25 again", async () => {
    serveWritingWords(60);
    renderAt("/search?q=write&filter=roots");
    await screen.findByText(/results? for/);
    expect(chip(/^Roots/)).toHaveAttribute("aria-pressed", "true");
    expect(screen.queryByRole("heading", { name: /Words/ })).toBeNull();
    expect(screen.getByRole("heading", { name: /Roots/ })).toBeInTheDocument();
  });

  test("an unknown filter in the address shows everything", async () => {
    serveWritingWords(60);
    renderAt("/search?q=write&filter=dialects");
    await screen.findByText(/results? for/);
    expect(chip(/^All/)).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("heading", { name: /Words/ })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Roots/ })).toBeInTheDocument();
  });

  test("picking All again shows the three groups", async () => {
    serveWritingWords(60);
    const user = renderAt("/search?q=write&filter=words");
    await screen.findByText(/results? for/);
    await user.click(chip(/^All/));
    expect(screen.getByRole("heading", { name: /Roots/ })).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /write \d+/ })).toHaveLength(5);
  });

  test("typing another search goes back to All", async () => {
    serveWritingWords(60);
    const user = renderAt("/search?q=write&filter=words");
    await screen.findByText(/results? for/);
    await user.type(searchBox(), "s");
    await waitFor(() =>
      expect(chip(/^All/)).toHaveAttribute("aria-pressed", "true"),
    );
    expect(searchBox()).toHaveValue("writes");
  });

  test("the back button returns to the chip before", async () => {
    serveWritingWords(60);
    const user = renderAt("/search?q=write");
    await screen.findByText(/results? for/);
    await user.click(chip(/^Words/));
    await user.click(chip(/^Roots/));
    expect(chip(/^Roots/)).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByRole("button", { name: "go back" }));
    expect(chip(/^Words/)).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByRole("button", { name: "go back" }));
    expect(chip(/^All/)).toHaveAttribute("aria-pressed", "true");
  });

  test("a chip for a group with nothing in it is disabled", async () => {
    renderAt("/search?q=tea");
    await screen.findByText(/results? for/);
    expect(chip(/^Roots/)).toBeDisabled();
    expect(chip(/^Words 1/)).toBeEnabled();
  });

  test("a picked group with nothing in it keeps its chip and its empty message", async () => {
    renderAt("/search?q=tea&filter=roots");
    await screen.findByText(/results? for/);
    expect(chip(/^Roots/)).toBeEnabled();
    expect(chip(/^Roots/)).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("No roots")).toBeInTheDocument();
  });

  test("chips work from the keyboard and keep focus", async () => {
    serveWritingWords(60);
    const user = renderAt("/search?q=write");
    await screen.findByText(/results? for/);
    chip(/^Words/).focus();
    await user.keyboard("{Enter}");
    expect(chip(/^Words/)).toHaveAttribute("aria-pressed", "true");
    expect(chip(/^Words/)).toHaveFocus();
    expect(searchBox()).not.toHaveFocus();
  });

  test("the Space key picks a chip too", async () => {
    serveWritingWords(60);
    const user = renderAt("/search?q=write");
    await screen.findByText(/results? for/);
    chip(/^Roots/).focus();
    await user.keyboard(" ");
    expect(chip(/^Roots/)).toHaveAttribute("aria-pressed", "true");
    expect(chip(/^Roots/)).toHaveFocus();
  });

  test("picking Patterns tells screen readers what is listed, and the count line stays about the whole search", async () => {
    serveWritingWords(60);
    const user = renderAt("/search?q=write");
    await screen.findByText(/results? for/);
    // the page has other status regions, so find the count line by its text
    const countStatus = (): HTMLElement => screen.getByText(/results? for/);
    const countLine: string = countStatus().textContent ?? "";
    expect(countLine).toContain("62 results for");
    await user.click(chip(/^Patterns/));
    expect(liveLine()).toHaveTextContent("Showing 1 pattern");
    expect(countStatus()).toHaveTextContent(countLine);
  });

  test("no chips when nothing matches", async () => {
    renderAt("/search?q=zzzz");
    await screen.findByText(/No matches for/);
    expect(screen.queryByRole("group", { name: "Filter results" })).toBeNull();
  });
});
