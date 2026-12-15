import { render, screen, within } from "@testing-library/react";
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

/** a button that goes back one history entry */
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

/** @returns the entry pane, once the entry has loaded */
async function entryPane(): Promise<HTMLElement> {
  await screen.findByRole("heading", { level: 1 });
  return screen.getByRole("region", { name: "Entry" });
}

describe("root view", () => {
  test("shows the root, its latin letters and its core idea", async () => {
    renderAt("/root/0");
    const pane = await entryPane();
    expect(pane).toHaveTextContent("Root");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "ك ت ب",
    );
    expect(pane).toHaveTextContent("k-t-b");
    expect(pane).toHaveTextContent("writing");
  });

  test("lists the words with their meaning, transliteration, pattern and part of speech", async () => {
    renderAt("/root/0");
    await entryPane();
    const list = screen.getByRole("list");
    expect(within(list).getAllByRole("listitem")).toHaveLength(5);
    const writer = within(list).getByRole("link", { name: /writer/ });
    expect(writer).toHaveTextContent("kātib");
    expect(writer).toHaveTextContent("فَاعِل");
    expect(writer).toHaveTextContent("noun");
    expect(writer).toHaveAttribute("href", "/word/2");
  });

  test("a row does not repeat the pattern's long meaning", async () => {
    renderAt("/root/0");
    await entryPane();
    const list = screen.getByRole("list");
    expect(list).not.toHaveTextContent("the doer");
    expect(list).not.toHaveTextContent("place of");
    expect(list).not.toHaveTextContent("a plural pattern");
  });

  test("a word with no pattern shows its transliteration and part of speech, and no pattern", async () => {
    renderAt("/root/0");
    await entryPane();
    const row = screen.getByRole("link", { name: /kitāb/ });
    expect(row).toHaveTextContent("kitāb · noun");
    expect(row).not.toHaveTextContent("فَاعِل");
  });

  test("starts with the basic verb, then the other words in the data's order", async () => {
    renderAt("/root/0");
    await entryPane();
    const titles: string[] = within(screen.getByRole("list"))
      .getAllByRole("link")
      .map((link) => link.textContent ?? "");
    expect(titles[0]).toContain("to write");
    expect(titles[1]).toContain("office");
    expect(titles[2]).toContain("book");
    expect(titles[3]).toContain("writer");
    expect(titles[4]).toContain("books");
  });

  test("words that only point at another word come last, behind show all", async () => {
    const extra: Lemma[] = [
      {
        headword: "كِتَابَة",
        partOfSpeech: "noun",
        glosses: ["verbal noun of كَتَبَ (kataba) (form I)"],
        transliteration: "kitāba",
        rootId: 0,
      },
      ...Array.from(
        { length: 6 },
        (_unused: unknown, position: number): Lemma => ({
          headword: `كَتَبَ${position}`,
          partOfSpeech: "noun",
          glosses: [`extra ${position}`],
          rootId: 0,
        }),
      ),
    ];
    const lemmas = [...FIXTURE_DICTIONARY.lemmas, ...extra];
    dictionaryServer.use(
      fileHandler("lemmas", lemmas),
      fileHandler("roots", [
        {
          letters: "ك ت ب",
          // the note-only word is listed first in the data
          memberIds: [
            8,
            4,
            3,
            2,
            0,
            1,
            ...extra.slice(1).map((_e, i) => 9 + i),
          ],
          gloss: "writing",
        },
        FIXTURE_DICTIONARY.roots[1],
      ]),
    );
    const user = renderAt("/root/0");
    await entryPane();
    expect(screen.getAllByRole("listitem")).toHaveLength(10);
    expect(screen.queryByText(/verbal noun of/)).toBeNull();
    await user.click(screen.getByRole("button", { name: "Show all" }));
    const rows = screen.getAllByRole("listitem");
    expect(rows).toHaveLength(12);
    expect(rows[11]).toHaveTextContent("verbal noun of");
  });

  test("without transliteration a root row has no dangling separator", async () => {
    window.localStorage.setItem(READING_MODE_STORAGE_KEY, "bare");
    renderAt("/root/0");
    await entryPane();
    const row = screen.getByRole("link", { name: /writer/ });
    expect(row).not.toHaveTextContent("·");
    expect(row).toHaveTextContent("noun");
  });

  test("without transliteration a pattern's example row has no dangling separator", async () => {
    window.localStorage.setItem(READING_MODE_STORAGE_KEY, "bare");
    renderAt("/pattern/2");
    await entryPane();
    const row = screen.getByRole("link", { name: /writer/ });
    expect(row).not.toHaveTextContent("·");
  });

  test("a root with no core idea has no pill and nothing is guessed", async () => {
    renderAt("/root/1");
    const pane = await entryPane();
    expect(pane).toHaveTextContent("d-r-s");
    expect(pane).not.toHaveTextContent("writing");
    expect(document.querySelector("article header p.rounded-2xl")).toBeNull();
  });

  test("a short list has no show-all button", async () => {
    renderAt("/root/0");
    await entryPane();
    expect(screen.queryByRole("button", { name: "Show all" })).toBeNull();
  });

  test("a long list starts short, and show all reveals the rest", async () => {
    const extra: Lemma[] = Array.from({ length: 8 }, (_unused, position) => ({
      headword: `كَتَبَ${position}`,
      partOfSpeech: "noun",
      glosses: [`extra ${position}`],
      rootId: 0,
    }));
    const lemmas = [...FIXTURE_DICTIONARY.lemmas, ...extra];
    dictionaryServer.use(
      fileHandler("lemmas", lemmas),
      fileHandler("roots", [
        {
          letters: "ك ت ب",
          memberIds: [0, 1, 2, 3, 4, ...extra.map((_e, i) => 8 + i)],
          gloss: "writing",
        },
        FIXTURE_DICTIONARY.roots[1],
      ]),
    );
    const user = renderAt("/root/0");
    await entryPane();
    expect(screen.getAllByRole("listitem")).toHaveLength(10);
    await user.click(screen.getByRole("button", { name: "Show all" }));
    expect(screen.getAllByRole("listitem")).toHaveLength(13);
    expect(screen.getByRole("button", { name: "Show fewer" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    await user.click(screen.getByRole("button", { name: "Show fewer" }));
    expect(screen.getAllByRole("listitem")).toHaveLength(10);
  });

  test("highlights the word the user came from, with more than colour", async () => {
    renderAt("/root/0?word=2");
    await entryPane();
    const current = screen.getByRole("link", { current: true });
    expect(current).toHaveTextContent("writer");
    expect(current.className).toContain("border-s-4");
    expect(screen.getAllByRole("link", { current: true })).toHaveLength(1);
  });

  test("links to the root's wiktionary page", async () => {
    renderAt("/root/0");
    const pane = await entryPane();
    expect(
      within(pane).getByRole("link", { name: /Wiktionary/ }),
    ).toHaveAttribute(
      "href",
      `https://en.wiktionary.org/wiki/${encodeURIComponent("ك ت ب")}`,
    );
  });

  test("hides transliteration in the bare reading mode", async () => {
    window.localStorage.setItem(READING_MODE_STORAGE_KEY, "bare");
    renderAt("/root/0");
    const pane = await entryPane();
    expect(pane).not.toHaveTextContent("kātib");
    expect(pane).not.toHaveTextContent("k-t-b");
  });

  test("carries the search text to the words it links to", async () => {
    renderAt(`/root/0?q=${encodeURIComponent("كاتبون")}`);
    await entryPane();
    expect(screen.getByRole("link", { name: /writer/ })).toHaveAttribute(
      "href",
      expect.stringContaining("/word/2?q="),
    );
  });

  test("an unknown root shows the not-found message", async () => {
    renderAt("/root/999");
    expect(
      await screen.findByRole("heading", {
        name: "We couldn't find that entry",
      }),
    ).toBeInTheDocument();
  });

  test("shows loading while the files arrive", () => {
    renderAt("/root/0");
    expect(
      within(screen.getByRole("region", { name: "Entry" })).getByRole("status"),
    ).toHaveTextContent("Loading the dictionary…");
  });
});

describe("pattern view", () => {
  test("shows the template and its plain meaning", async () => {
    renderAt("/pattern/2");
    const pane = await entryPane();
    expect(pane).toHaveTextContent("Pattern");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("فَاعِل");
    expect(pane).toHaveTextContent("the doer");
  });

  test("lists example words from different roots, each with its root", async () => {
    renderAt("/pattern/2");
    await entryPane();
    const rows = screen.getAllByRole("listitem");
    expect(rows).toHaveLength(2);
    expect(rows[0]).toHaveTextContent("writer");
    expect(rows[0]).toHaveTextContent("ك ت ب");
    expect(rows[1]).toHaveTextContent("student");
    expect(rows[1]).toHaveTextContent("د ر س");
  });

  test("highlights the current word when it is one of the examples", async () => {
    renderAt("/pattern/2?word=7");
    await entryPane();
    expect(screen.getByRole("link", { current: true })).toHaveTextContent(
      "student",
    );
  });

  test("highlights nothing when the current word is not an example", async () => {
    renderAt("/pattern/2?word=0");
    await entryPane();
    expect(screen.queryByRole("link", { current: true })).toBeNull();
  });

  test("says the meaning is written for the app and has no wiktionary link", async () => {
    renderAt("/pattern/2");
    const pane = await entryPane();
    expect(pane).toHaveTextContent("Pattern meanings are written for rhizai.");
    expect(within(pane).queryByRole("link", { name: /Wiktionary/ })).toBeNull();
  });

  test("an unknown pattern shows the not-found message", async () => {
    renderAt("/pattern/999");
    expect(
      await screen.findByRole("heading", {
        name: "We couldn't find that entry",
      }),
    ).toBeInTheDocument();
  });
});

describe("links to roots and patterns", () => {
  test("a result row for a root opens the root view", async () => {
    const user = renderAt(`/search?q=${encodeURIComponent("كتب")}`);
    await user.click(await screen.findByRole("link", { name: /writing/ }));
    expect(await screen.findByRole("heading", { level: 1 })).toHaveTextContent(
      "ك ت ب",
    );
  });

  test("a result row for a pattern opens the pattern view", async () => {
    const user = renderAt(`/search?q=${encodeURIComponent("فاعل")}`);
    await user.click(await screen.findByRole("link", { name: /the doer/ }));
    expect(await screen.findByRole("heading", { level: 1 })).toHaveTextContent(
      "فَاعِل",
    );
  });

  test("the root and pattern links on a word open their views with the word kept", async () => {
    const user = renderAt("/word/2");
    await user.click(await screen.findByRole("link", { name: /Root/ }));
    expect(
      await screen.findByRole("link", { current: true }),
    ).toHaveTextContent("writer");
  });
});

describe("page titles and history", () => {
  test("a root and a pattern name the page after themselves", async () => {
    renderAt("/root/0");
    await entryPane();
    expect(document.title).toBe("ك ت ب · rhizai");
  });

  test("a pattern names the page after its template", async () => {
    renderAt("/pattern/2");
    await entryPane();
    expect(document.title).toBe("فَاعِل · rhizai");
  });

  test("word, then root, then back shows the word again", async () => {
    const user = renderAt("/word/2");
    await user.click(await screen.findByRole("tab", { name: /Root/ }));
    await screen.findByRole("heading", { level: 1, name: "ك ت ب" });
    await user.click(screen.getByRole("button", { name: "go back" }));
    expect(
      await screen.findByRole("heading", { level: 1, name: "كَاتِب" }),
    ).toBeInTheDocument();
  });
});
