import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { ToastProvider, useToast } from "./toast-provider";

/** @returns buttons that drive the toast */
function Controls(): React.JSX.Element {
  const { showToast, dismissToast } = useToast();
  return (
    <>
      <button type="button" onClick={() => showToast("First", 1000)}>
        first
      </button>
      <button type="button" onClick={() => showToast("Second", 1000)}>
        second
      </button>
      <button type="button" onClick={dismissToast}>
        dismiss
      </button>
    </>
  );
}

/** @returns the chip, which is the polite live region */
function chip(): HTMLElement {
  const element: Element | null = document.querySelector("[aria-live=polite]");
  if (!(element instanceof HTMLElement)) {
    throw new Error("no chip");
  }
  return element;
}

/**
 * clicks a button inside act.
 * @param name the button name
 */
function press(name: string): void {
  act(() => {
    screen.getByRole("button", { name }).click();
  });
}

describe("ToastProvider", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    render(
      <ToastProvider>
        <Controls />
      </ToastProvider>,
    );
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  test("shows a message, then takes it away and empties the text", () => {
    expect(chip()).toBeEmptyDOMElement();
    press("first");
    expect(chip()).toHaveTextContent("First");
    expect(chip()).toHaveAttribute("data-shown", "true");
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(chip()).toHaveAttribute("data-shown", "false");
    expect(chip()).toHaveTextContent("First");
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(chip()).toBeEmptyDOMElement();
  });

  test("a second message replaces the first and restarts the timer", () => {
    press("first");
    act(() => {
      vi.advanceTimersByTime(800);
    });
    press("second");
    act(() => {
      vi.advanceTimersByTime(800);
    });
    expect(chip()).toHaveTextContent("Second");
    expect(chip()).toHaveAttribute("data-shown", "true");
  });

  test("dismiss takes it away now", () => {
    press("first");
    press("dismiss");
    expect(chip()).toHaveAttribute("data-shown", "false");
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(chip()).toBeEmptyDOMElement();
  });

  test("useToast outside a provider throws", () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(() => render(<Controls />)).toThrow(/ToastProvider/);
  });
});
