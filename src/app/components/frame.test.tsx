import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { describe, expect, test } from "vitest";
import { ReadingModeProvider } from "../state/reading-mode-provider";
import { ThemeProvider } from "../state/theme-provider";
import { Frame } from "./frame";

describe("Frame", () => {
  test("shows an empty state in both panes when there is no entry", () => {
    render(
      <MemoryRouter>
        <ThemeProvider>
          <ReadingModeProvider>
            <Frame />
          </ReadingModeProvider>
        </ThemeProvider>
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
        <ThemeProvider>
          <ReadingModeProvider>
            <Frame secondary={<p>side content</p>}>
              <p>main content</p>
            </Frame>
          </ReadingModeProvider>
        </ThemeProvider>
      </MemoryRouter>,
    );
    expect(screen.getByText("main content")).toBeInTheDocument();
    expect(screen.getByText("side content")).toBeInTheDocument();
    expect(screen.queryByText("Nothing here yet")).toBeNull();
  });

  test("has the wordmark link, one main landmark and the bottom bar controls", () => {
    render(
      <MemoryRouter>
        <ThemeProvider>
          <ReadingModeProvider>
            <Frame />
          </ReadingModeProvider>
        </ThemeProvider>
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
        <ThemeProvider>
          <ReadingModeProvider>
            <Frame />
          </ReadingModeProvider>
        </ThemeProvider>
      </MemoryRouter>,
    );
    const entryPane = screen.getByRole("region", { name: "Entry" });
    expect(entryPane).toHaveTextContent("كَاتِب");
    expect(entryPane).toHaveTextContent("kātib");
    await user.click(
      screen.getByRole("button", { name: "Reading mode: Full" }),
    );
    expect(entryPane).toHaveTextContent("كَاتِب");
    expect(entryPane).not.toHaveTextContent("kātib");
    await user.click(
      screen.getByRole("button", { name: "Reading mode: Vowels" }),
    );
    expect(entryPane).toHaveTextContent("كاتب");
  });
});
