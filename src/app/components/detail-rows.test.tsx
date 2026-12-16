import { FIXTURE_DICTIONARY } from "@lib/search/fixture-dictionary";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { delay, HttpResponse, http } from "msw";
import { useState } from "react";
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
import { DATA_FILE_URLS } from "@/data/dictionary-files";
import { ArabicDisplayProvider } from "@/state/arabic-display-provider";
import { READING_MODE_SETTING } from "@/state/reading-mode";
import { ReadingModeProvider } from "@/state/reading-mode-provider";
import { TransliterationStyleProvider } from "@/state/transliteration-style-provider";
import {
  detailFileHandler,
  detailRequestCounts,
  dictionaryServer,
  failingDetailFileHandler,
  resetRequestCounts,
} from "@/test-utils/dictionary-server";
import { DictionaryProviders } from "@/test-utils/dictionary-wrapper";
import { EtymologyRow } from "./etymology-row";
import { FormsRow } from "./forms-row";
import { MoreMeaningsRow } from "./more-meanings-row";

beforeAll(() => dictionaryServer.listen({ onUnhandledFrame: "error" }));
afterEach(() => dictionaryServer.resetHandlers());
afterAll(() => dictionaryServer.close());
beforeEach(() => {
  resetRequestCounts();
  window.localStorage.clear();
});

/**
 * renders rows with the providers they need.
 * @param children the rows
 * @returns a user to click with
 */
function renderRows(
  children: React.ReactNode,
): ReturnType<typeof userEvent.setup> {
  render(
    <MemoryRouter>
      <DictionaryProviders>
        <ArabicDisplayProvider>
          <TransliterationStyleProvider>
            <ReadingModeProvider>{children}</ReadingModeProvider>
          </TransliterationStyleProvider>
        </ArabicDisplayProvider>
      </DictionaryProviders>
    </MemoryRouter>,
  );
  return userEvent.setup();
}

/** shows the etymology row for a word, with a button that moves to another word */
function WordSwitcher(): React.JSX.Element {
  const [lemmaId, setLemmaId] = useState<number>(0);
  return (
    <>
      <EtymologyRow key={lemmaId} lemmaId={lemmaId} data={FIXTURE_DICTIONARY} />
      <button type="button" onClick={() => setLemmaId(3)}>
        next word
      </button>
    </>
  );
}

describe("rows closed", () => {
  test("show their names closed and request nothing", async () => {
    renderRows(
      <>
        <MoreMeaningsRow lemmaId={2} data={FIXTURE_DICTIONARY} />
        <EtymologyRow lemmaId={0} data={FIXTURE_DICTIONARY} />
      </>,
    );
    expect(
      screen.getByRole("button", { name: "More meanings" }),
    ).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByRole("button", { name: "Etymology" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(Object.values(detailRequestCounts)).toEqual([0, 0, 0]);
  });
});

describe("more meanings", () => {
  test("opens to the extra meanings in order, fetching only that file", async () => {
    const user = renderRows(
      <MoreMeaningsRow lemmaId={2} data={FIXTURE_DICTIONARY} />,
    );
    await user.click(screen.getByRole("button", { name: "More meanings" }));
    const items = await screen.findAllByRole("listitem");
    expect(items.map((item) => item.textContent)).toEqual([
      "scribe",
      "secretary of state",
    ]);
    expect(detailRequestCounts).toEqual({
      moreMeanings: 1,
      etymology: 0,
      wordForms: 0,
    });
  });

  test("keeps a note that points at another word apart, after the plain meanings", async () => {
    dictionaryServer.use(
      detailFileHandler("moreMeanings", {
        "2": ["verbal noun of كَتَبَ (kataba)", "scribe"],
      }),
    );
    const user = renderRows(
      <MoreMeaningsRow lemmaId={2} data={FIXTURE_DICTIONARY} />,
    );
    await user.click(screen.getByRole("button", { name: "More meanings" }));
    const lists = await screen.findAllByRole("list");
    expect(lists).toHaveLength(2);
    expect(lists[0]).toHaveTextContent("scribe");
    expect(lists[1]).toHaveTextContent("verbal noun of");
  });
});

describe("etymology", () => {
  test("opens to the whole text", async () => {
    const user = renderRows(
      <EtymologyRow lemmaId={3} data={FIXTURE_DICTIONARY} />,
    );
    await user.click(screen.getByRole("button", { name: "Etymology" }));
    const paragraph = (await screen.findByText(/From the verb/)).closest("p");
    expect(paragraph).toHaveTextContent("From the verb كَتَبَ (kataba).");
  });

  test("shows arabic inside it in the arabic face", async () => {
    const user = renderRows(
      <EtymologyRow lemmaId={3} data={FIXTURE_DICTIONARY} />,
    );
    await user.click(screen.getByRole("button", { name: "Etymology" }));
    const paragraph = (await screen.findByText(/From the verb/)).closest("p");
    const arabic = paragraph?.querySelector('[lang="ar"]');
    expect(arabic).toHaveTextContent("كَتَبَ");
  });

  test("shows markup as written, and does not read it as html", async () => {
    const user = renderRows(
      <EtymologyRow lemmaId={0} data={FIXTURE_DICTIONARY} />,
    );
    await user.click(screen.getByRole("button", { name: "Etymology" }));
    const paragraph = (await screen.findByText(/From Proto-Semitic/)).closest(
      "p",
    );
    expect(paragraph).toHaveTextContent("<b>to write</b>");
    expect(paragraph?.querySelector("b")).toBeNull();
  });
});

describe("loading and failing", () => {
  test("shows a loading state while the file arrives", async () => {
    dictionaryServer.use(
      http.get(`*${DATA_FILE_URLS.etymology}`, async () => {
        await delay(150);
        return HttpResponse.json({ "3": "From the verb." });
      }),
    );
    const user = renderRows(
      <EtymologyRow lemmaId={3} data={FIXTURE_DICTIONARY} />,
    );
    await user.click(screen.getByRole("button", { name: "Etymology" }));
    expect(screen.getByRole("status")).toHaveTextContent("Loading…");
    expect(await screen.findByText("From the verb.")).toBeInTheDocument();
    expect(screen.queryByRole("status")).toBeNull();
  });

  test("says it did not load, with no raw error, and recovers on Try again", async () => {
    dictionaryServer.use(failingDetailFileHandler("etymology"));
    const user = renderRows(
      <>
        <MoreMeaningsRow lemmaId={2} data={FIXTURE_DICTIONARY} />
        <EtymologyRow lemmaId={3} data={FIXTURE_DICTIONARY} />
      </>,
    );
    await user.click(screen.getByRole("button", { name: "Etymology" }));
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("This didn't load.");
    expect(alert).not.toHaveTextContent(/500|status|Error/);

    dictionaryServer.use(detailFileHandler("etymology"));
    await user.click(within(alert).getByRole("button", { name: "Try again" }));
    expect(await screen.findByText(/From the verb/)).toBeInTheDocument();
    expect(detailRequestCounts.etymology).toBe(2);
    // the other row was never touched
    expect(detailRequestCounts.moreMeanings).toBe(0);
  });

  test("a row that failed does not stop another row working", async () => {
    dictionaryServer.use(failingDetailFileHandler("etymology"));
    const user = renderRows(
      <>
        <MoreMeaningsRow lemmaId={2} data={FIXTURE_DICTIONARY} />
        <EtymologyRow lemmaId={3} data={FIXTURE_DICTIONARY} />
      </>,
    );
    await user.click(screen.getByRole("button", { name: "Etymology" }));
    await screen.findByRole("alert");
    await user.click(screen.getByRole("button", { name: "More meanings" }));
    expect(await screen.findByText("scribe")).toBeInTheDocument();
  });
});

describe("reuse", () => {
  test("a second word reads the file already fetched, with no new request", async () => {
    const user = renderRows(<WordSwitcher />);
    await user.click(screen.getByRole("button", { name: "Etymology" }));
    await screen.findByText(/From Proto-Semitic/);
    await user.click(screen.getByRole("button", { name: "next word" }));
    // the new word's row starts closed
    expect(screen.getByRole("button", { name: "Etymology" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    await user.click(screen.getByRole("button", { name: "Etymology" }));
    expect(await screen.findByText(/From the verb/)).toBeInTheDocument();
    expect(detailRequestCounts.etymology).toBe(1);
  });
});

describe("forms", () => {
  test("a verb is named Conjugation and lists each form with its label", async () => {
    const user = renderRows(
      <FormsRow lemmaId={0} partOfSpeech="verb" searchText="" />,
    );
    await user.click(screen.getByRole("button", { name: "Conjugation" }));
    const items = await screen.findAllByRole("listitem");
    expect(items).toHaveLength(3);
    expect(items[0]).toHaveTextContent("يَكْتُبُ");
    expect(items[0]).toHaveTextContent("present, he");
    expect(detailRequestCounts.wordForms).toBe(1);
  });

  test.each([
    ["noun", "Plurals and forms"],
    ["adj", "Plurals and forms"],
    ["adv", "Forms"],
  ])("%s is named %s", (partOfSpeech, name) => {
    renderRows(
      <FormsRow lemmaId={3} partOfSpeech={partOfSpeech} searchText="" />,
    );
    expect(screen.getByRole("button", { name })).toBeInTheDocument();
  });

  test("marks the searched form in words, ignoring vowels, and no other form", async () => {
    const user = renderRows(
      <FormsRow lemmaId={0} partOfSpeech="verb" searchText="يكتب" />,
    );
    await user.click(screen.getByRole("button", { name: "Conjugation" }));
    const items = await screen.findAllByRole("listitem");
    expect(items[0]).toHaveTextContent("You searched this");
    expect(items[1]).not.toHaveTextContent("You searched this");
    expect(items[2]).not.toHaveTextContent("You searched this");
  });

  test("marks nothing when there was no search", async () => {
    const user = renderRows(
      <FormsRow lemmaId={0} partOfSpeech="verb" searchText="" />,
    );
    await user.click(screen.getByRole("button", { name: "Conjugation" }));
    await screen.findAllByRole("listitem");
    expect(screen.queryByText(/You searched this/)).toBeNull();
  });

  test("says so when the list is empty", async () => {
    dictionaryServer.use(detailFileHandler("wordForms", { "3": [] }));
    const user = renderRows(
      <FormsRow lemmaId={3} partOfSpeech="noun" searchText="" />,
    );
    await user.click(screen.getByRole("button", { name: "Plurals and forms" }));
    expect(
      await screen.findByText("No forms are listed for this word."),
    ).toBeInTheDocument();
  });

  test("shows the forms without vowels in the bare reading mode", async () => {
    window.localStorage.setItem(READING_MODE_SETTING.key, "bare");
    const user = renderRows(
      <FormsRow lemmaId={0} partOfSpeech="verb" searchText="" />,
    );
    await user.click(screen.getByRole("button", { name: "Conjugation" }));
    const items = await screen.findAllByRole("listitem");
    expect(items[0]).toHaveTextContent("يكتب");
    expect(items[0]).not.toHaveTextContent("يَكْتُبُ");
  });
});
