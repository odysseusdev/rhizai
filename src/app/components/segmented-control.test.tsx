import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, test } from "vitest";
import { SegmentedControl } from "./segmented-control";

const OPTIONS = [
  { value: "one", label: "One" },
  { value: "two", label: "Two" },
  { value: "three", label: "Three" },
] as const;

/** @returns a control with state, starting on the first option */
function Harness(): React.JSX.Element {
  const [value, setValue] = useState<"one" | "two" | "three">("one");
  return (
    <SegmentedControl
      label="Number"
      options={OPTIONS}
      value={value}
      onChange={setValue}
    />
  );
}

describe("SegmentedControl", () => {
  test("is a named group with the selected option pressed", () => {
    render(<Harness />);
    const group = screen.getByRole("group", { name: "Number" });
    expect(group).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "One" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("button", { name: "Two" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  });

  test("clicking and the keyboard change the option", async () => {
    const user = renderHarness();
    await user.click(screen.getByRole("button", { name: "Two" }));
    expect(screen.getByRole("button", { name: "Two" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    screen.getByRole("button", { name: "Three" }).focus();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("button", { name: "Three" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  test("pressing the selected option again keeps it selected", async () => {
    const user = renderHarness();
    await user.click(screen.getByRole("button", { name: "One" }));
    expect(screen.getByRole("button", { name: "One" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  test("every segment has a 44px target", () => {
    render(<Harness />);
    for (const button of screen.getAllByRole("button")) {
      expect(button).toHaveClass("h-11");
    }
  });
});

/** @returns a user, with the harness rendered */
function renderHarness(): ReturnType<typeof userEvent.setup> {
  render(<Harness />);
  return userEvent.setup();
}
