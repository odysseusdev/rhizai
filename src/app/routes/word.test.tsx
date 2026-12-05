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

/** a button that opens another word, for the tests that check rows reset */
function GoToWord({ lemmaId }: { lemmaId: number }): React.JSX.Element {
  const navigate = useNavigate();
  return (
    <button type="button" onClick={() => navigate(`/word/${lemmaId}`)}>
      open word {lemmaId}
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
                <GoToWord lemmaId={3} />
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

describe("word header", () => {
  test("shows the type, the arabic, the transliteration and the meaning pill", async () => {
    renderAt("/word/0");
    const pane = await entryPane();
    expect(pane).toHaveTextContent("verb");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("كَتَبَ");
    expect(pane).toHaveTextContent("kataba");
    expect(pane).toHaveTextContent("to write");
  });

  test("shows several meanings in one pill, separated by commas", async () => {
    renderAt("/word/2");
    expect(await screen.findByText("writer, author")).toBeInTheDocument();
  });

  test("keeps the meaning in the pill and puts notes like verbal noun of under it", async () => {
    const note: string = "verbal noun of كَتَبَ (kataba) (form I)";
    dictionaryServer.use(
      fileHandler(
        "lemmas",
        FIXTURE_DICTIONARY.lemmas.map((lemma, position) =>
          position === 3 ? { ...lemma, glosses: [note, "book"] } : lemma,
        ),
      ),
    );
    renderAt("/word/3");
    const pane = await entryPane();
    expect(within(pane).getByText("book")).toBeInTheDocument();
    const notes = within(pane).getByRole("list");
    expect(notes).toHaveTextContent(note);
    expect(notes).not.toHaveTextContent("book");
  });

  test("leaves out the transliteration line when there is none", async () => {
    dictionaryServer.use(
      fileHandler(
        "lemmas",
        FIXTURE_DICTIONARY.lemmas.map((lemma, position) =>
          position === 5 ? { ...lemma, transliteration: undefined } : lemma,
        ),
      ),
    );
    renderAt("/word/5");
    const pane = await entryPane();
    expect(pane).toHaveTextContent("tea");
    expect(pane).not.toHaveTextContent("shāy");
  });

  test("names the page after the word", async () => {
    renderAt("/word/2");
    await entryPane();
    expect(document.title).toBe("كَاتِب · rhizai");
  });
});

describe("entry that does not exist", () => {
  test.each(["/word/999", "/word/abc", "/word/-1", "/word/1.5"])(
    "%s shows a message and a way back, inside the frame",
    async (path) => {
      renderAt(path);
      expect(
        await screen.findByRole("heading", {
          name: "We couldn't find that entry",
        }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole("link", { name: "Back to the start" }),
      ).toHaveAttribute("href", "/");
      expect(screen.getByRole("button", { name: "Menu" })).toBeInTheDocument();
    },
  );
});

describe("formula line", () => {
  test("shows root, pattern and meaning when both parts are known", async () => {
    renderAt("/word/2");
    const pane = await entryPane();
    expect(pane).toHaveTextContent("(writing)");
    expect(pane).toHaveTextContent("(the doer)");
    expect(
      within(pane).getByText("writer", { selector: "strong" }),
    ).toBeInTheDocument();
  });

  test.each([
    ["no pattern", "/word/3"],
    ["a root with no core idea", "/word/7"],
    ["no root and no pattern", "/word/5"],
  ])(
    "is left out for a word with %s, and never half shown",
    async (_name, path) => {
      renderAt(path);
      const pane = await entryPane();
      expect(pane).not.toHaveTextContent("(writing)");
      expect(pane).not.toHaveTextContent("(the doer)");
      expect(pane.querySelector("strong")).toBeNull();
    },
  );
});

describe("root and pattern links", () => {
  test("link to the root and the pattern", async () => {
    renderAt("/word/0");
    await entryPane();
    expect(screen.getByRole("link", { name: /Root/ })).toHaveAttribute(
      "href",
      "/root/0?word=0",
    );
    expect(screen.getByRole("link", { name: /Pattern/ })).toHaveAttribute(
      "href",
      "/pattern/0?word=0",
    );
  });

  test("a word with no root or pattern shows neither and says nothing about it", async () => {
    renderAt("/word/5");
    const pane = await entryPane();
    expect(within(pane).queryByRole("link", { name: /Root/ })).toBeNull();
    expect(within(pane).queryByRole("link", { name: /Pattern/ })).toBeNull();
    expect(pane).not.toHaveTextContent(/no root|no pattern|unknown/i);
  });

  test("a word with a root but no pattern shows only the root", async () => {
    renderAt("/word/3");
    const pane = await entryPane();
    expect(
      within(pane).getByRole("link", { name: /Root/ }),
    ).toBeInTheDocument();
    expect(within(pane).queryByRole("link", { name: /Pattern/ })).toBeNull();
  });
});

describe("searched form callout", () => {
  test("names a labelled form", async () => {
    renderAt(`/word/2?q=${encodeURIComponent("كاتبون")}`);
    const pane = await entryPane();
    expect(pane).toHaveTextContent("You searched كاتبون, the plural.");
  });

  test("says it is a form of the word when the form has no label", async () => {
    dictionaryServer.use(
      fileHandler("forms", { ...FIXTURE_DICTIONARY.forms, كاتبان: [[2]] }),
    );
    renderAt(`/word/2?q=${encodeURIComponent("كاتبان")}`);
    const pane = await entryPane();
    expect(pane).toHaveTextContent("You searched كاتبان, a form of this word.");
  });

  test("says what was attached at the start", async () => {
    // lemma 3 is كِتَاب
    renderAt(`/word/3?q=${encodeURIComponent("بالكتاب")}`);
    expect(await entryPane()).toHaveTextContent(
      "You searched بالكتاب, the word with “in the” at the start.",
    );
  });

  test("says what was attached at the end", async () => {
    renderAt(`/word/3?q=${encodeURIComponent("كتابها")}`);
    expect(await entryPane()).toHaveTextContent(
      "You searched كتابها, the word with “her” at the end.",
    );
  });

  test("says what was attached at both ends", async () => {
    renderAt(`/word/3?q=${encodeURIComponent("وكتابها")}`);
    expect(await entryPane()).toHaveTextContent(
      "You searched وكتابها, the word with “and” at the start and “her” at the end.",
    );
  });

  test("says nothing for a word the search does not reach that way", async () => {
    renderAt(`/word/2?q=${encodeURIComponent("بالكتاب")}`);
    expect(await entryPane()).not.toHaveTextContent("You searched");
  });

  test("shows after choosing a result found by an attached particle", async () => {
    const user = renderAt(`/search?q=${encodeURIComponent("بالكتاب")}`);
    await user.click(await screen.findByRole("link", { name: /book/ }));
    expect(await entryPane()).toHaveTextContent(
      "You searched بالكتاب, the word with “in the” at the start.",
    );
  });

  test("is not shown when the search was the word itself", async () => {
    renderAt(`/word/2?q=${encodeURIComponent("كاتب")}`);
    expect(await entryPane()).not.toHaveTextContent("You searched");
  });

  test("is not shown when the word was opened without a search", async () => {
    renderAt("/word/2");
    expect(await entryPane()).not.toHaveTextContent("You searched");
  });

  test("is not shown for an english search", async () => {
    renderAt("/word/2?q=writer");
    expect(await entryPane()).not.toHaveTextContent("You searched");
  });

  test("shows after choosing a result from a search for an inflected form", async () => {
    const user = renderAt(`/search?q=${encodeURIComponent("كاتبون")}`);
    await user.click(await screen.findByRole("link", { name: /writer/ }));
    const pane = await entryPane();
    expect(pane).toHaveTextContent("You searched كاتبون, the plural.");
  });
});

describe("source line", () => {
  test("links to the exact wiktionary page", async () => {
    renderAt("/word/0");
    const pane = await entryPane();
    const link = within(pane).getByRole("link", { name: /Wiktionary/ });
    expect(link).toHaveAttribute(
      "href",
      `https://en.wiktionary.org/wiki/${encodeURIComponent("كتب")}`,
    );
    expect(link).toHaveAttribute("target", "_blank");
    expect(pane).toHaveTextContent("CC BY-SA 4.0");
  });

  test("shows the credit with no link when the word has no page title", async () => {
    renderAt("/word/5");
    const pane = await entryPane();
    expect(pane).toHaveTextContent("Source: Wiktionary · CC BY-SA 4.0");
    expect(within(pane).queryByRole("link", { name: /Wiktionary/ })).toBeNull();
  });
});

describe("loading", () => {
  test("shows the loading state while the files arrive", () => {
    renderAt("/word/0");
    expect(
      within(screen.getByRole("region", { name: "Entry" })).getByRole("status"),
    ).toHaveTextContent("Loading the dictionary…");
  });
});

describe("detail rows", () => {
  test("shows only the rows the word has, all closed", async () => {
    renderAt("/word/0");
    const pane = await entryPane();
    expect(
      within(pane).getByRole("button", { name: "Etymology" }),
    ).toHaveAttribute("aria-expanded", "false");
    expect(
      within(pane).getByRole("button", { name: "Conjugation" }),
    ).toHaveAttribute("aria-expanded", "false");
    expect(
      within(pane).queryByRole("button", { name: "More meanings" }),
    ).toBeNull();
  });

  test("shows the more meanings row for a word that has them", async () => {
    renderAt("/word/2");
    const pane = await entryPane();
    expect(
      within(pane).getByRole("button", { name: "More meanings" }),
    ).toBeInTheDocument();
    expect(
      within(pane).queryByRole("button", { name: "Etymology" }),
    ).toBeNull();
  });

  test("a word with no details shows no rows", async () => {
    renderAt("/word/1");
    const pane = await entryPane();
    expect(
      within(pane).queryByRole("button", {
        name: /meanings|Etymology|forms|Conjugation/,
      }),
    ).toBeNull();
  });

  test("rows start closed again when another word opens", async () => {
    const user = renderAt("/word/0");
    const pane = await entryPane();
    await user.click(within(pane).getByRole("button", { name: "Etymology" }));
    expect(
      within(pane).getByRole("button", { name: "Etymology" }),
    ).toHaveAttribute("aria-expanded", "true");
    await user.click(screen.getByRole("button", { name: "open word 3" }));
    expect(
      await within(pane).findByRole("button", { name: "Etymology" }),
    ).toHaveAttribute("aria-expanded", "false");
  });

  test("marks the searched form in the forms row", async () => {
    const user = renderAt("/word/0?q=يكتب");
    const pane = await entryPane();
    await user.click(within(pane).getByRole("button", { name: "Conjugation" }));
    expect(
      await within(pane).findByText(/You searched this/),
    ).toBeInTheDocument();
  });

  test("a word with only an etymology shows just that row", async () => {
    dictionaryServer.use(
      fileHandler(
        "lemmas",
        FIXTURE_DICTIONARY.lemmas.map((lemma, position) =>
          position === 3 ? { ...lemma, detailFlags: 2 } : lemma,
        ),
      ),
    );
    renderAt("/word/3");
    const pane = await entryPane();
    expect(
      within(pane).getByRole("button", { name: "Etymology" }),
    ).toBeInTheDocument();
    expect(
      within(pane).queryByRole("button", {
        name: /meanings|forms|Conjugation/,
      }),
    ).toBeNull();
  });

  test("each row's button names the panel it controls once open", async () => {
    const user = renderAt("/word/0");
    const pane = await entryPane();
    const row = within(pane).getByRole("button", { name: "Etymology" });
    await user.click(row);
    const panelId: string | null = row.getAttribute("aria-controls");
    expect(panelId).not.toBeNull();
    expect(document.getElementById(panelId ?? "")).not.toBeNull();
  });
});

describe("focus on opening a word", () => {
  test("a reload leaves focus alone", async () => {
    renderAt("/word/0");
    await entryPane();
    expect(screen.getByRole("heading", { level: 1 })).not.toHaveFocus();
  });

  test("opening another word moves focus to its heading", async () => {
    const user = renderAt("/word/0");
    await entryPane();
    await user.click(screen.getByRole("button", { name: "open word 3" }));
    const heading: HTMLElement = await screen.findByRole("heading", {
      level: 1,
    });
    await waitFor(() => expect(heading).toHaveFocus());
  });
});

describe("copying the arabic", () => {
  test("the button sits beside the heading and does not change its name", async () => {
    renderAt("/word/0");
    await entryPane();
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("كَتَبَ");
    expect(
      screen.getByRole("button", { name: "Copy Arabic: كَتَبَ" }),
    ).toBeInTheDocument();
  });

  test("copies the word as the reading mode shows it", async () => {
    const user = renderAt("/word/0");
    await entryPane();
    await user.click(screen.getByRole("button", { name: "Copy Arabic: كَتَبَ" }));
    expect(await navigator.clipboard.readText()).toBe("كَتَبَ");
    // full, then vowels, then bare
    await user.click(
      screen.getByRole("button", { name: "Reading mode: Full" }),
    );
    await user.click(
      screen.getByRole("button", { name: "Reading mode: Vowels" }),
    );
    await user.click(screen.getByRole("button", { name: "Copy Arabic: كتب" }));
    expect(await navigator.clipboard.readText()).toBe("كتب");
  });

  test("the message does not carry over to the next word", async () => {
    const user = renderAt("/word/0");
    await entryPane();
    await user.click(screen.getByRole("button", { name: "Copy Arabic: كَتَبَ" }));
    // the chip floats above the page, outside the entry pane
    expect(screen.getByText("Copied")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "open word 3" }));
    await waitFor(() => expect(screen.queryByText("Copied")).toBeNull());
  });
});

describe("root and pattern chips", () => {
  test("dim under the pointer and when pressed, and keep their focus ring", async () => {
    renderAt("/word/0");
    await entryPane();
    for (const name of [/^Root/, /^Pattern/]) {
      const chip: HTMLElement = await screen.findByRole("link", { name });
      expect(chip).toHaveClass(
        "hover:opacity-80",
        "active:opacity-70",
        "transition-opacity",
        "focus-visible:ring-3",
      );
    }
  });
});
