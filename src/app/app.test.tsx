import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { describe, expect, test } from "vitest";
import { AppRoutes } from "./app";
import { ArabicDisplayProvider } from "./state/arabic-display-provider";
import { ReadingModeProvider } from "./state/reading-mode-provider";
import { ThemeProvider } from "./state/theme-provider";
import { TransliterationStyleProvider } from "./state/transliteration-style-provider";
import { DictionaryProviders } from "./test-utils/dictionary-wrapper";

/**
 * renders the screens at an address.
 * @param path the address to start on
 * @returns the testing library result
 */
function renderAt(path: string): ReturnType<typeof render> {
  return render(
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

describe("landing screen", () => {
  test("shows the name, tagline, description and a search pill", () => {
    renderAt("/");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "rhizai",
    );
    expect(
      screen.getByText("A root-first Arabic dictionary"),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Look up any word to see the root it grows from and the pattern that shaped it.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole("searchbox", { name: "Search" })).toHaveAttribute(
      "placeholder",
      "Search Arabic or English",
    );
  });

  test("has no reading-mode or menu button", () => {
    renderAt("/");
    expect(screen.queryByRole("button", { name: /Reading mode/ })).toBeNull();
    expect(screen.queryByRole("button", { name: "Menu" })).toBeNull();
  });

  test("has one main landmark and a page title", () => {
    renderAt("/");
    expect(screen.getAllByRole("main")).toHaveLength(1);
    expect(document.title).toBe("rhizai");
  });

  test("the pill follows the direction of what is typed", async () => {
    const user = userEvent.setup();
    renderAt("/");
    const box = screen.getByRole("searchbox", { name: "Search" });
    expect(box).toHaveAttribute("dir", "auto");
    await user.type(box, "ك");
    expect(screen.getByRole("searchbox", { name: "Search" })).toHaveAttribute(
      "dir",
      "auto",
    );
  });
});

describe("not found", () => {
  test("shows inside the frame with a link back", () => {
    renderAt("/nowhere");
    expect(
      screen.getByRole("heading", { name: "Page not found" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Reading mode: Full" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Back to the start" }),
    ).toHaveAttribute("href", "/");
  });

  test("has one main landmark and a page title", () => {
    renderAt("/nowhere");
    expect(screen.getAllByRole("main")).toHaveLength(1);
    expect(document.title).toBe("Page not found · rhizai");
  });

  test("the link back shows landing", async () => {
    const user = userEvent.setup();
    renderAt("/nowhere");
    await user.click(screen.getByRole("link", { name: "Back to the start" }));
    expect(
      within(screen.getByRole("main")).getByRole("heading", { level: 1 }),
    ).toHaveTextContent("rhizai");
    expect(screen.queryByRole("banner")).toBeNull();
  });
});
