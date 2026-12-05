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
import { AppRoutes } from "../app";
import { ArabicDisplayProvider } from "../state/arabic-display-provider";
import { READING_MODE_STORAGE_KEY } from "../state/reading-mode";
import { ReadingModeProvider } from "../state/reading-mode-provider";
import { RECENT_SEARCHES_STORAGE_KEY } from "../state/recent-searches";
import { ThemeProvider } from "../state/theme-provider";
import { TransliterationStyleProvider } from "../state/transliteration-style-provider";
import {
  dictionaryServer,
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

/**
 * keeps some recent searches on the device, newest first, as a past visit would have.
 * @param searches the searches
 */
function seed(searches: string[]): void {
  window.localStorage.setItem(
    RECENT_SEARCHES_STORAGE_KEY,
    JSON.stringify(searches),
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

const searchBox = (): HTMLElement =>
  screen.getByRole("searchbox", { name: "Search" });

describe("recent searches on the landing screen", () => {
  test("lists them newest first under the pill", () => {
    seed(["writer", "كَتَبَ", "daughter"]);
    renderAt("/");
    const list = screen.getByRole("region", { name: "Recent searches" });
    const buttons = within(list)
      .getAllByRole("listitem")
      .map((item) => item.textContent);
    expect(buttons).toEqual(["writer", "كَتَبَ", "daughter"]);
  });

  test("the landing screen is as it was with no history", () => {
    renderAt("/");
    expect(screen.queryByText("Recent searches")).toBeNull();
    expect(
      screen.getByText("A root-first Arabic dictionary"),
    ).toBeInTheDocument();
  });

  test("Arabic follows the reading mode", () => {
    window.localStorage.setItem(READING_MODE_STORAGE_KEY, "bare");
    seed(["كَتَبَ"]);
    renderAt("/");
    expect(
      within(screen.getByRole("region", { name: "Recent searches" })).getByRole(
        "listitem",
      ),
    ).toHaveTextContent("كتب");
  });

  test("pressing one runs that search", async () => {
    seed(["كتب"]);
    const user = renderAt("/");
    await user.click(screen.getByRole("button", { name: "كتب" }));
    expect(await screen.findByText(/results? for/)).toBeInTheDocument();
    expect(searchBox()).toHaveValue("كتب");
    // the list belongs to the empty pill
    expect(screen.queryByText("Recent searches")).toBeNull();
  });

  test("on a phone, clearing does not raise the keyboard", async () => {
    stubViewportWidth(500);
    seed(["writer"]);
    const user = renderAt("/");
    await user.click(
      screen.getByRole("button", { name: "Clear recent searches" }),
    );
    expect(screen.queryByText("Recent searches")).toBeNull();
    expect(searchBox()).not.toHaveFocus();
  });

  test("clearing empties the list, says so, and keeps focus on the pill", async () => {
    stubViewportWidth(1200);
    seed(["writer", "daughter"]);
    const user = renderAt("/");
    await user.click(
      screen.getByRole("button", { name: "Clear recent searches" }),
    );
    expect(screen.queryByText("Recent searches")).toBeNull();
    expect(screen.getByText("Recent searches cleared")).toBeInTheDocument();
    expect(searchBox()).toHaveFocus();
    expect(window.localStorage.getItem(RECENT_SEARCHES_STORAGE_KEY)).toBe("[]");
  });

  test("a corrupt stored list is no list", () => {
    window.localStorage.setItem(RECENT_SEARCHES_STORAGE_KEY, "{oops");
    renderAt("/");
    expect(screen.queryByText("Recent searches")).toBeNull();
  });
});

describe("recent searches on the empty search screen", () => {
  test("shows them in place of the empty state", () => {
    seed(["writer"]);
    renderAt("/search");
    expect(screen.getByRole("button", { name: "writer" })).toBeInTheDocument();
    expect(screen.queryByText("Nothing here yet")).toBeNull();
  });

  test("keeps the empty state when there are none", () => {
    renderAt("/search");
    expect(screen.getByText("Nothing here yet")).toBeInTheDocument();
  });

  test("typing hides the list and the results take over", async () => {
    seed(["writer"]);
    const user = renderAt("/search");
    await user.type(searchBox(), "كتب");
    expect(await screen.findByText(/results? for/)).toBeInTheDocument();
    expect(screen.queryByText("Recent searches")).toBeNull();
  });

  test("clearing leaves the empty state back, with focus on the pill", async () => {
    stubViewportWidth(1200);
    seed(["writer"]);
    const user = renderAt("/search");
    await user.click(
      screen.getByRole("button", { name: "Clear recent searches" }),
    );
    await waitFor(() =>
      expect(screen.getByText("Nothing here yet")).toBeInTheDocument(),
    );
    expect(screen.getByText("Recent searches cleared")).toBeInTheDocument();
    expect(searchBox()).toHaveFocus();
  });

  test("the clear button's name contains its visible text", () => {
    seed(["writer"]);
    renderAt("/search");
    const button = screen.getByRole("button", {
      name: "Clear recent searches",
    });
    expect(button).toHaveTextContent("Clear");
  });
});
