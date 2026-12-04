import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test } from "vitest";
import { DetailRow } from "./detail-row";

/** @returns a row with some content, for the tests */
function Row(): React.JSX.Element {
  return (
    <DetailRow title="Etymology">
      <p>From the verb kataba.</p>
    </DetailRow>
  );
}

describe("DetailRow", () => {
  test("starts closed, with its content out of the page", () => {
    render(<Row />);
    const button = screen.getByRole("button", { name: "Etymology" });
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("From the verb kataba.")).toBeNull();
  });

  test("opens on click and closes again", async () => {
    const user = userEvent.setup();
    render(<Row />);
    const button = screen.getByRole("button", { name: "Etymology" });
    await user.click(button);
    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("From the verb kataba.")).toBeInTheDocument();
    await user.click(button);
    expect(button).toHaveAttribute("aria-expanded", "false");
  });

  test("opens with Enter and with Space", async () => {
    const user = userEvent.setup();
    render(<Row />);
    await user.tab();
    expect(screen.getByRole("button", { name: "Etymology" })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(screen.getByText("From the verb kataba.")).toBeInTheDocument();
    await user.keyboard(" ");
    expect(screen.getByRole("button", { name: "Etymology" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  });

  test("its name is a heading, and the chevron is hidden from screen readers", () => {
    render(<Row />);
    expect(
      screen.getByRole("heading", { level: 2, name: "Etymology" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Etymology" }).querySelector("svg"),
    ).toHaveAttribute("aria-hidden", "true");
  });

  test("the heading level can be 3", () => {
    render(
      <DetailRow title="Forms" headingLevel={3}>
        <p>x</p>
      </DetailRow>,
    );
    expect(screen.getByRole("heading", { level: 3 })).toBeInTheDocument();
  });

  test("is at least 44px tall and drops its motion when reduced motion is asked for", () => {
    render(<Row />);
    const button = screen.getByRole("button", { name: "Etymology" });
    expect(button.className).toContain("min-h-11");
    expect(button.querySelector("svg")?.getAttribute("class")).toContain(
      "motion-reduce:transition-none",
    );
  });

  test("rows open and close on their own", async () => {
    const user = userEvent.setup();
    render(
      <>
        <DetailRow title="More meanings">
          <p>one</p>
        </DetailRow>
        <DetailRow title="Etymology">
          <p>two</p>
        </DetailRow>
      </>,
    );
    await user.click(screen.getByRole("button", { name: "More meanings" }));
    await user.click(screen.getByRole("button", { name: "Etymology" }));
    expect(screen.getByText("one")).toBeInTheDocument();
    expect(screen.getByText("two")).toBeInTheDocument();
  });
});
