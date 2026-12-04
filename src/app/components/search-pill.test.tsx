import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, test } from "vitest";
import { SearchPill } from "./search-pill";

/** @returns a pill with its own state, like the screens use it */
function StatefulPill(): React.JSX.Element {
  const [value, setValue] = useState<string>("");
  return <SearchPill value={value} onValueChange={setValue} />;
}

describe("SearchPill", () => {
  test("has no clear button when empty", () => {
    render(<StatefulPill />);
    expect(screen.queryByRole("button", { name: "Clear search" })).toBeNull();
  });

  test("shows a clear button once there is text", async () => {
    const user = userEvent.setup();
    render(<StatefulPill />);
    await user.type(screen.getByRole("searchbox"), "root");
    expect(
      screen.getByRole("button", { name: "Clear search" }),
    ).toBeInTheDocument();
  });

  test("clearing empties the pill and keeps focus in it", async () => {
    const user = userEvent.setup();
    render(<StatefulPill />);
    const box = screen.getByRole("searchbox");
    await user.type(box, "كاتبون");
    await user.click(screen.getByRole("button", { name: "Clear search" }));
    expect(box).toHaveValue("");
    expect(box).toHaveFocus();
    expect(screen.queryByRole("button", { name: "Clear search" })).toBeNull();
  });

  test("a floating pill has a shadow and a plain one does not", () => {
    const { container, rerender } = render(
      <SearchPill value="" onValueChange={() => undefined} floating />,
    );
    // the shadow sits on shadcn's input group, which has no accessible name to query by
    expect(container.querySelector('[data-slot="input-group"]')).toHaveClass(
      "shadow-float",
    );
    rerender(<SearchPill value="" onValueChange={() => undefined} />);
    expect(
      container.querySelector('[data-slot="input-group"]'),
    ).not.toHaveClass("shadow-float");
  });

  test("lets the text pick its own direction, so Arabic and English both read naturally", () => {
    render(<StatefulPill />);
    expect(screen.getByRole("searchbox", { name: "Search" })).toHaveAttribute(
      "dir",
      "auto",
    );
  });
});
