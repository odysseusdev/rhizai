import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { describe, expect, test } from "vitest";
import { ArabicDisplayProvider } from "../state/arabic-display-provider";
import { ReadingModeProvider } from "../state/reading-mode-provider";
import { ThemeProvider } from "../state/theme-provider";
import { TransliterationStyleProvider } from "../state/transliteration-style-provider";
import { DictionaryProviders } from "../test-utils/dictionary-wrapper";
import { Frame } from "./frame";

describe("Frame", () => {
  test("shows an empty state in both panes when there is no entry", () => {
    render(
      <MemoryRouter>
        <DictionaryProviders>
          <ThemeProvider>
            <ArabicDisplayProvider>
              <TransliterationStyleProvider>
                <ReadingModeProvider>
                  <Frame />
                </ReadingModeProvider>
              </TransliterationStyleProvider>
            </ArabicDisplayProvider>
          </ThemeProvider>
        </DictionaryProviders>
      </MemoryRouter>,
    );
    const entryPane = screen.getByRole("region", { name: "Entry" });
    const sidePane = screen.getByRole("region", { name: "Root and pattern" });
    expect(entryPane).toHaveTextContent("Nothing here yet");
    expect(sidePane).toHaveTextContent("No root or pattern yet");
  });

  test("shows what it is given instead of the empty states", () => {
    render(
      <MemoryRouter>
        <DictionaryProviders>
          <ThemeProvider>
            <ArabicDisplayProvider>
              <TransliterationStyleProvider>
                <ReadingModeProvider>
                  <Frame secondary={<p>side content</p>}>
                    <p>main content</p>
                  </Frame>
                </ReadingModeProvider>
              </TransliterationStyleProvider>
            </ArabicDisplayProvider>
          </ThemeProvider>
        </DictionaryProviders>
      </MemoryRouter>,
    );
    expect(screen.getByText("main content")).toBeInTheDocument();
    expect(screen.getByText("side content")).toBeInTheDocument();
    expect(screen.queryByText("Nothing here yet")).toBeNull();
  });

  test("has the wordmark link, one main landmark and the bottom bar controls", () => {
    render(
      <MemoryRouter>
        <DictionaryProviders>
          <ThemeProvider>
            <ArabicDisplayProvider>
              <TransliterationStyleProvider>
                <ReadingModeProvider>
                  <Frame />
                </ReadingModeProvider>
              </TransliterationStyleProvider>
            </ArabicDisplayProvider>
          </ThemeProvider>
        </DictionaryProviders>
      </MemoryRouter>,
    );
    expect(
      screen.getByRole("link", { name: "rhizai, back to the start" }),
    ).toHaveAttribute("href", "/");
    expect(screen.getAllByRole("main")).toHaveLength(1);
    expect(
      screen.getByRole("searchbox", { name: "Search" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Reading mode: Full" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Menu" })).toBeInTheDocument();
  });

  test("the empty state's arabic sample follows the reading mode", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <DictionaryProviders>
          <ThemeProvider>
            <ArabicDisplayProvider>
              <TransliterationStyleProvider>
                <ReadingModeProvider>
                  <Frame />
                </ReadingModeProvider>
              </TransliterationStyleProvider>
            </ArabicDisplayProvider>
          </ThemeProvider>
        </DictionaryProviders>
      </MemoryRouter>,
    );
    const entryPane = screen.getByRole("region", { name: "Entry" });
    expect(entryPane).toHaveTextContent("بَحْث");
    expect(entryPane).toHaveTextContent("baḥth");
    await user.click(
      screen.getByRole("button", { name: "Reading mode: Full" }),
    );
    expect(entryPane).toHaveTextContent("بَحْث");
    expect(entryPane).not.toHaveTextContent("baḥth");
    await user.click(
      screen.getByRole("button", { name: "Reading mode: Vowels" }),
    );
    expect(entryPane).toHaveTextContent("بحث");
  });

  test("the results layout gives the content the whole width and drops the second pane", () => {
    const { container } = render(
      <MemoryRouter>
        <DictionaryProviders>
          <ThemeProvider>
            <ArabicDisplayProvider>
              <TransliterationStyleProvider>
                <ReadingModeProvider>
                  <Frame layout="results">
                    <p>results here</p>
                  </Frame>
                </ReadingModeProvider>
              </TransliterationStyleProvider>
            </ArabicDisplayProvider>
          </ThemeProvider>
        </DictionaryProviders>
      </MemoryRouter>,
    );
    expect(
      screen.getByRole("region", { name: "Search results" }),
    ).toHaveTextContent("results here");
    expect(
      screen.queryByRole("region", { name: "Root and pattern" }),
    ).toBeNull();
    // the wordmark stays pinned on wide screens while results are shown, as it does beside a word
    expect(container.querySelector("header")).not.toHaveClass("md:hidden");
    expect(
      screen.getByRole("link", { name: "rhizai, back to the start" }),
    ).toBeInTheDocument();
    expect(container.querySelector("main")).toHaveClass("md:grid-cols-1");
  });
});
