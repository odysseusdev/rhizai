import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { LoadState } from "./load-state";

describe("LoadState", () => {
  it("says the dictionary is loading", () => {
    render(<LoadState status="loading" onRetry={() => {}} />);
    expect(screen.getByRole("status")).toHaveTextContent(
      "Loading the dictionary…",
    );
  });

  it("explains the failure in plain words and offers a retry", async () => {
    const onRetry = vi.fn();
    render(<LoadState status="error" onRetry={onRetry} />);
    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("The dictionary didn't load");
    expect(alert).toHaveTextContent("Check your connection and try again.");
    expect(alert.textContent).not.toMatch(/error|stack|\.json|status/i);
    await userEvent
      .setup()
      .click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledOnce();
  });
});
