import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, test } from "vitest";
import { ThemeProvider } from "../state/theme-provider";
import { Frame } from "./frame";

describe("Frame", () => {
  test("shows an empty state in both panes when there is no entry", () => {
    render(
      <MemoryRouter>
        <ThemeProvider>
          <Frame />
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
          <Frame secondary={<p>side content</p>}>
            <p>main content</p>
          </Frame>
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
          <Frame />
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
      screen.getByRole("button", { name: "Reading mode" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Menu" })).toBeInTheDocument();
  });
});
