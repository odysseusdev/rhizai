import { act, render, screen, within } from "@testing-library/react";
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
import { ReadingModeProvider } from "../state/reading-mode-provider";
import { ThemeProvider } from "../state/theme-provider";
import {
  dictionaryServer,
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

const NARROW = 400;
const WIDE = 1024;

/**
 * renders the screens at an address, at a pretend window width, with the fixture dictionary behind them.
 * @param path the address to start on
 * @param width the window width in pixels
 * @returns a user to click with, and a controller to resize the window
 */
function renderAt(
  path: string,
  width: number,
): {
  user: ReturnType<typeof userEvent.setup>;
  viewport: ReturnType<typeof stubViewportWidth>;
} {
  const viewport = stubViewportWidth(width);
  render(
    <MemoryRouter initialEntries={[path]}>
      <DictionaryProviders>
        <ThemeProvider>
          <ReadingModeProvider>
            <AppRoutes />
          </ReadingModeProvider>
        </ThemeProvider>
      </DictionaryProviders>
    </MemoryRouter>,
  );
  return { user: userEvent.setup(), viewport };
}

/** @returns the tab strip's tabs, in order, as their text */
function tabNames(): string[] {
  return screen.queryAllByRole("tab").map((tab) => tab.textContent ?? "");
}

describe("view strip on a narrow screen", () => {
  test("shows word, root and pattern for a word that has both, with the word selected", async () => {
    renderAt("/word/2", NARROW);
    await screen.findByRole("heading", { level: 1 });
    expect(tabNames()).toEqual(["Wordكَاتِب", "Rootك ت ب", "Patternفَاعِل"]);
    expect(screen.getByRole("tab", { name: /Word/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByRole("tab", { name: /Root/ })).toHaveAttribute(
      "aria-selected",
      "false",
    );
  });

  test("has no pattern segment when the word has no pattern", async () => {
    renderAt("/word/3", NARROW);
    await screen.findByRole("heading", { level: 1 });
    expect(tabNames()).toEqual(["Wordكِتَاب", "Rootك ت ب"]);
  });

  test("has no strip when the word has no root or pattern, since one segment repeats the view", async () => {
    renderAt("/word/5", NARROW);
    await screen.findByRole("heading", { level: 1 });
    expect(tabNames()).toEqual([]);
  });

  test("choosing a segment opens that view and marks it selected, and the word segment stays to go back", async () => {
    const { user } = renderAt("/word/2", NARROW);
    await user.click(await screen.findByRole("tab", { name: /Root/ }));
    expect(
      await screen.findByRole("heading", { level: 1, name: "ك ت ب" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Root/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    // the root view highlights the word the user came from
    expect(screen.getByRole("link", { current: true })).toHaveTextContent(
      "writer",
    );

    await user.click(screen.getByRole("tab", { name: /Pattern/ }));
    expect(
      await screen.findByRole("heading", { level: 1, name: "فَاعِل" }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: /Word/ }));
    expect(
      await screen.findByRole("heading", { level: 1, name: "كَاتِب" }),
    ).toBeInTheDocument();
  });

  test("a root opened from search has no strip, since it has only its own segment", async () => {
    renderAt("/root/0", NARROW);
    await screen.findByRole("heading", { level: 1 });
    expect(tabNames()).toEqual([]);
  });

  test("the view is the tab panel, labelled by the selected tab", async () => {
    renderAt("/word/2", NARROW);
    await screen.findByRole("heading", { level: 1 });
    expect(screen.getByRole("tabpanel")).toBeInTheDocument();
  });
});

describe("the two panes on a wide screen", () => {
  test("a word opens on the left with its root tab open on the right", async () => {
    renderAt("/word/2", WIDE);
    await screen.findByRole("heading", { level: 1 });
    const left = screen.getByRole("region", { name: "Entry" });
    const right = screen.getByRole("region", { name: "Root and pattern" });
    expect(within(left).getByRole("heading", { level: 1 })).toHaveTextContent(
      "كَاتِب",
    );
    expect(within(right).getByRole("tab", { name: /Root/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(
      within(right).getByRole("heading", { level: 2, name: "ك ت ب" }),
    ).toBeInTheDocument();
    // one page title and one top heading
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(document.title).toBe("كَاتِب · rhizai");
  });

  test("each pane has its own copy button for its own arabic", async () => {
    renderAt("/word/2", WIDE);
    await screen.findByRole("heading", { level: 1 });
    const left = screen.getByRole("region", { name: "Entry" });
    const right = screen.getByRole("region", { name: "Root and pattern" });
    expect(
      within(left).getByRole("button", { name: "Copy Arabic: كَاتِب" }),
    ).toBeInTheDocument();
    expect(
      within(right).getByRole("button", { name: "Copy Arabic: ك ت ب" }),
    ).toBeInTheDocument();
  });

  test("a word with only one of root and pattern shows that view with no tab strip", async () => {
    renderAt("/word/3", WIDE);
    await screen.findByRole("heading", { level: 1 });
    const right = screen.getByRole("region", { name: "Root and pattern" });
    expect(within(right).queryAllByRole("tab")).toHaveLength(0);
    expect(within(right).getAllByRole("heading").length).toBeGreaterThan(0);
  });

  test("a word with no root or pattern leaves the right pane on its empty state", async () => {
    renderAt("/word/5", WIDE);
    await screen.findByRole("heading", { level: 1 });
    expect(
      within(
        screen.getByRole("region", { name: "Root and pattern" }),
      ).getByText("No root or pattern yet"),
    ).toBeInTheDocument();
  });

  test("picking a word in the root list loads it on the left and keeps the root tab open", async () => {
    const { user } = renderAt("/word/2", WIDE);
    await screen.findByRole("heading", { level: 1 });
    const right = screen.getByRole("region", { name: "Root and pattern" });
    await user.click(within(right).getByRole("link", { name: /kitāb/ }));

    const left = screen.getByRole("region", { name: "Entry" });
    expect(
      await within(left).findByRole("heading", { level: 1, name: "كِتَاب" }),
    ).toBeInTheDocument();
    const rightNow = screen.getByRole("region", { name: "Root and pattern" });
    // kitāb has a root but no pattern, so the root view stays with no tab strip
    expect(within(rightNow).queryAllByRole("tab")).toHaveLength(0);
    expect(
      within(rightNow).getByRole("link", { current: true }),
    ).toHaveTextContent("book");
  });

  test("picking a word in the pattern list keeps the pattern tab open", async () => {
    const { user } = renderAt("/word/2", WIDE);
    await user.click(await screen.findByRole("tab", { name: /Pattern/ }));
    const right = screen.getByRole("region", { name: "Root and pattern" });
    await user.click(
      await within(right).findByRole("link", { name: /student/ }),
    );

    expect(
      await screen.findByRole("heading", { level: 1, name: "دَارِس" }),
    ).toBeInTheDocument();
    expect(
      within(
        screen.getByRole("region", { name: "Root and pattern" }),
      ).getByRole("tab", { name: /Pattern/ }),
    ).toHaveAttribute("aria-selected", "true");
  });

  test("choosing a tab keeps the word on the left", async () => {
    const { user } = renderAt("/word/2", WIDE);
    await user.click(await screen.findByRole("tab", { name: /Pattern/ }));
    expect(
      within(screen.getByRole("region", { name: "Entry" })).getByRole(
        "heading",
        {
          level: 1,
        },
      ),
    ).toHaveTextContent("كَاتِب");
    expect(screen.getByRole("tab", { name: /Pattern/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });

  test("a root opens on its base word, the simplest verb, with the root tab open", async () => {
    renderAt("/root/0", WIDE);
    await screen.findByRole("heading", { level: 1 });
    expect(
      within(screen.getByRole("region", { name: "Entry" })).getByRole(
        "heading",
        {
          level: 1,
        },
      ),
    ).toHaveTextContent("كَتَبَ");
    expect(screen.getByRole("tab", { name: /Root/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });

  test("a pattern opens on its first example with the pattern tab open", async () => {
    renderAt("/pattern/2", WIDE);
    await screen.findByRole("heading", { level: 1 });
    expect(
      within(screen.getByRole("region", { name: "Entry" })).getByRole(
        "heading",
        {
          level: 1,
        },
      ),
    ).toHaveTextContent("كَاتِب");
    expect(screen.getByRole("tab", { name: /Pattern/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });

  test("a root reached from a word keeps that word on the left", async () => {
    renderAt("/root/0?word=2", WIDE);
    await screen.findByRole("heading", { level: 1 });
    expect(
      within(screen.getByRole("region", { name: "Entry" })).getByRole(
        "heading",
        {
          level: 1,
        },
      ),
    ).toHaveTextContent("كَاتِب");
  });
});

describe("opening a result", () => {
  test("a word result opens its word view", async () => {
    const { user } = renderAt(
      `/search?q=${encodeURIComponent("كاتبون")}`,
      NARROW,
    );
    await user.click(await screen.findByRole("link", { name: /writer/ }));
    expect(
      await screen.findByRole("heading", { level: 1, name: "كَاتِب" }),
    ).toBeInTheDocument();
  });

  test("a root result on narrow opens the root view", async () => {
    const { user } = renderAt(`/search?q=${encodeURIComponent("كتب")}`, NARROW);
    await user.click(await screen.findByRole("link", { name: /writing/ }));
    expect(
      await screen.findByRole("heading", { level: 1, name: "ك ت ب" }),
    ).toBeInTheDocument();
  });

  test("a root result on wide opens its base word on the left and the root tab on the right", async () => {
    const { user } = renderAt(`/search?q=${encodeURIComponent("كتب")}`, WIDE);
    await user.click(await screen.findByRole("link", { name: /writing/ }));
    expect(
      await within(
        await screen.findByRole("region", { name: "Entry" }),
      ).findByRole("heading", { level: 1, name: "كَتَبَ" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Root/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });
});

describe("resizing with an entry open", () => {
  test("widening a root view moves to base word on the left and root tab on the right, without fetching again", async () => {
    const { viewport } = renderAt("/root/0", NARROW);
    expect(
      await screen.findByRole("heading", { level: 1, name: "ك ت ب" }),
    ).toBeInTheDocument();
    const fetched = { ...requestCounts };

    act(() => viewport.setWidth(WIDE));
    expect(
      await within(screen.getByRole("region", { name: "Entry" })).findByRole(
        "heading",
        { level: 1, name: "كَتَبَ" },
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Root/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(requestCounts).toEqual(fetched);
  });

  test("narrowing a word with its tab open shows the word view with its strip, and keeps the search text", async () => {
    const { viewport } = renderAt(
      `/word/2?q=${encodeURIComponent("كاتبون")}&tab=root`,
      WIDE,
    );
    await screen.findByRole("heading", { level: 1 });
    act(() => viewport.setWidth(NARROW));
    expect(
      await screen.findByRole("heading", { level: 1, name: "كَاتِب" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Word/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByRole("searchbox", { name: "Search" })).toHaveValue(
      "كاتبون",
    );
    expect(screen.getByText(/You searched/)).toBeInTheDocument();
  });
});
