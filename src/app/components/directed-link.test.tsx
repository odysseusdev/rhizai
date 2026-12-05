import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { DirectedLink } from "./directed-link";

const directedNavigate = vi.fn((_direction: unknown, go: () => void) => go());

vi.mock("@/state/use-directed-navigate", () => ({
  useDirectedNavigate: () => directedNavigate,
}));

/** renders a link on one page that leads to another */
function renderLink(): ReturnType<typeof userEvent.setup> {
  render(
    <MemoryRouter initialEntries={["/start"]}>
      <Routes>
        <Route
          path="/start"
          element={
            <DirectedLink to="/root/1" direction="forward">
              Root
            </DirectedLink>
          }
        />
        <Route path="/root/1" element={<p>root page</p>} />
      </Routes>
    </MemoryRouter>,
  );
  return userEvent.setup();
}

beforeEach(() => {
  directedNavigate.mockClear();
});

describe("DirectedLink", () => {
  test("is a real link to where it goes", () => {
    renderLink();
    expect(screen.getByRole("link", { name: "Root" })).toHaveAttribute(
      "href",
      "/root/1",
    );
  });

  test("a plain click navigates as a directed navigation", async () => {
    const user = renderLink();
    await user.click(screen.getByRole("link", { name: "Root" }));
    expect(directedNavigate).toHaveBeenCalledWith(
      "forward",
      expect.any(Function),
    );
    expect(screen.getByText("root page")).toBeInTheDocument();
  });

  test("the keyboard follows it the same way", async () => {
    const user = renderLink();
    screen.getByRole("link", { name: "Root" }).focus();
    await user.keyboard("{Enter}");
    expect(directedNavigate).toHaveBeenCalledTimes(1);
    expect(screen.getByText("root page")).toBeInTheDocument();
  });

  test("a click with a modifier key is left to the browser", async () => {
    const user = renderLink();
    await user.keyboard("{Control>}");
    await user.click(screen.getByRole("link", { name: "Root" }));
    await user.keyboard("{/Control}");
    expect(directedNavigate).not.toHaveBeenCalled();
  });
});
