import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { describe, expect, test } from "vitest";
import { AppRoutes } from "./app";

/**
 * renders the screens at an address.
 * @param path the address to start on
 * @returns the testing library result
 */
function renderAt(path: string): ReturnType<typeof render> {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  );
}

describe("landing screen", () => {
  test("shows the name, tagline, description and a search pill", () => {
    renderAt("/");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "rhizai",
    );
    expect(screen.getByText("arabic, root first.")).toBeInTheDocument();
    expect(
      screen.getByText("see the root and pattern behind every word."),
    ).toBeInTheDocument();
    expect(screen.getByRole("searchbox", { name: "search" })).toHaveAttribute(
      "placeholder",
      "search arabic or english",
    );
  });

  test("has no reading-mode or menu button", () => {
    renderAt("/");
    expect(screen.queryByRole("button", { name: /reading mode/ })).toBeNull();
    expect(screen.queryByRole("button", { name: "menu" })).toBeNull();
  });

  test("has one main landmark and a page title", () => {
    renderAt("/");
    expect(screen.getAllByRole("main")).toHaveLength(1);
    expect(document.title).toBe("rhizai");
  });

  test("typing keeps the text and nothing else happens", async () => {
    const user = userEvent.setup();
    renderAt("/");
    const box = screen.getByRole("searchbox", { name: "search" });
    await user.type(box, "كتب");
    expect(box).toHaveValue("كتب");
    expect(box).toHaveAttribute("dir", "auto");
    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
  });
});

describe("not found", () => {
  test("shows inside the frame with a link back", () => {
    renderAt("/nowhere");
    expect(
      screen.getByRole("heading", { name: "page not found" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "reading mode" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "back to the start" }),
    ).toHaveAttribute("href", "/");
  });

  test("has one main landmark and a page title", () => {
    renderAt("/nowhere");
    expect(screen.getAllByRole("main")).toHaveLength(1);
    expect(document.title).toBe("page not found · rhizai");
  });

  test("the link back shows landing", async () => {
    const user = userEvent.setup();
    renderAt("/nowhere");
    await user.click(screen.getByRole("link", { name: "back to the start" }));
    expect(
      within(screen.getByRole("main")).getByRole("heading", { level: 1 }),
    ).toHaveTextContent("rhizai");
    expect(screen.queryByRole("banner")).toBeNull();
  });
});
