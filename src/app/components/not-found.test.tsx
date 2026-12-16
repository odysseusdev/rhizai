import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useNavigate } from "react-router";
import { describe, expect, test } from "vitest";
import { NotFound } from "./not-found";

/**
 * a button that opens an address with no entry.
 * @returns the button
 */
function GoToMissing(): React.JSX.Element {
  const navigate = useNavigate();
  return (
    <button type="button" onClick={() => navigate("/missing")}>
      open missing
    </button>
  );
}

describe("NotFound", () => {
  test("moves focus to its heading when a link leads to it", async () => {
    render(
      <MemoryRouter initialEntries={["/start"]}>
        <GoToMissing />
        <Routes>
          <Route path="/missing" element={<NotFound kind="entry" />} />
        </Routes>
      </MemoryRouter>,
    );
    await userEvent.click(screen.getByRole("button", { name: "open missing" }));
    expect(
      await screen.findByRole("heading", {
        name: "We couldn't find that entry",
      }),
    ).toHaveFocus();
  });

  test("leaves focus alone on a reload", () => {
    render(
      <MemoryRouter initialEntries={["/missing"]}>
        <Routes>
          <Route path="/missing" element={<NotFound kind="entry" />} />
        </Routes>
      </MemoryRouter>,
    );
    expect(
      screen.getByRole("heading", { name: "We couldn't find that entry" }),
    ).not.toHaveFocus();
  });

  test("names an unknown page as a page", () => {
    render(
      <MemoryRouter initialEntries={["/missing"]}>
        <Routes>
          <Route path="/missing" element={<NotFound kind="page" />} />
        </Routes>
      </MemoryRouter>,
    );
    expect(
      screen.getByRole("heading", { name: "Page not found" }),
    ).toBeInTheDocument();
    expect(screen.getByText("There's nothing at this address.")).toBeVisible();
  });
});
