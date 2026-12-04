import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, test } from "vitest";
import { Frame } from "./frame";

describe("Frame", () => {
  test("shows an empty state in both panes when there is no entry", () => {
    render(
      <MemoryRouter>
        <Frame />
      </MemoryRouter>,
    );
    const entryPane = screen.getByRole("region", { name: "entry" });
    const sidePane = screen.getByRole("region", { name: "root and pattern" });
    expect(entryPane).toHaveTextContent("nothing here yet.");
    expect(sidePane).toHaveTextContent("no root or pattern yet.");
  });

  test("shows what it is given instead of the empty states", () => {
    render(
      <MemoryRouter>
        <Frame secondary={<p>side content</p>}>
          <p>main content</p>
        </Frame>
      </MemoryRouter>,
    );
    expect(screen.getByText("main content")).toBeInTheDocument();
    expect(screen.getByText("side content")).toBeInTheDocument();
    expect(screen.queryByText("nothing here yet.")).toBeNull();
  });

  test("has the wordmark link, one main landmark and the bottom bar controls", () => {
    render(
      <MemoryRouter>
        <Frame />
      </MemoryRouter>,
    );
    expect(
      screen.getByRole("link", { name: "rhizai, back to the start" }),
    ).toHaveAttribute("href", "/");
    expect(screen.getAllByRole("main")).toHaveLength(1);
    expect(
      screen.getByRole("searchbox", { name: "search" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "reading mode" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "menu" })).toBeInTheDocument();
  });
});
