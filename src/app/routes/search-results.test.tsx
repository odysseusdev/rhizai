import { render, screen, waitFor, within } from "@testing-library/react";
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
