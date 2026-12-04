import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { READING_MODE_STORAGE_KEY } from "./reading-mode";
import { ReadingModeProvider, useReadingMode } from "./reading-mode-provider";

/** @returns a consumer that shows the mode and has a cycle button */
function ReadingModeProbe(): React.JSX.Element {
  const { mode, cycleMode } = useReadingMode();
  return (
    <div>
      <output aria-label="current mode">{mode}</output>
      <button type="button" onClick={cycleMode}>
        cycle
      </button>
    </div>
  );
}

/** @returns the probe wrapped in the provider */
function renderProbe(): ReturnType<typeof render> {
  return render(
    <ReadingModeProvider>
      <ReadingModeProbe />
    </ReadingModeProvider>,
  );
}

describe("ReadingModeProvider", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  test("starts on full on a first visit", () => {
    renderProbe();
    expect(screen.getByLabelText("current mode")).toHaveTextContent("full");
  });

  test("cycles in order and stores each choice", async () => {
    const user = userEvent.setup();
    renderProbe();
    await user.click(screen.getByRole("button", { name: "cycle" }));
    expect(screen.getByLabelText("current mode")).toHaveTextContent("vowels");
    await user.click(screen.getByRole("button", { name: "cycle" }));
    expect(window.localStorage.getItem(READING_MODE_STORAGE_KEY)).toBe("bare");
    await user.click(screen.getByRole("button", { name: "cycle" }));
    expect(screen.getByLabelText("current mode")).toHaveTextContent("full");
  });

  test("restores the stored mode on reload", () => {
    window.localStorage.setItem(READING_MODE_STORAGE_KEY, "bare");
    renderProbe();
    expect(screen.getByLabelText("current mode")).toHaveTextContent("bare");
  });

  test("falls back to full for an unknown stored value", () => {
    window.localStorage.setItem(READING_MODE_STORAGE_KEY, "sparkly");
    renderProbe();
    expect(screen.getByLabelText("current mode")).toHaveTextContent("full");
  });

  test("still cycles for the session when storage is unavailable", async () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    const user = userEvent.setup();
    renderProbe();
    expect(screen.getByLabelText("current mode")).toHaveTextContent("full");
    await user.click(screen.getByRole("button", { name: "cycle" }));
    expect(screen.getByLabelText("current mode")).toHaveTextContent("vowels");
  });

  test("throws a clear error outside the provider", () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(() => render(<ReadingModeProbe />)).toThrow(
      "useReadingMode must be used inside a ReadingModeProvider",
    );
  });
});
