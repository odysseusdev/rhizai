import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, test, vi } from "vitest";
import { ToastProvider } from "@/state/toast-provider";
import { CopyButton } from "./copy-button";

const LABEL = "Copy Arabic: كَتَبَ";

/** @returns the toast chip, which is the live region that says how the copy went */
function status(): HTMLElement {
  const region: HTMLElement | null =
    document.querySelector("[aria-live=polite]");
  if (region === null) {
    throw new Error("there is no toast chip");
  }
  return region;
}

/**
 * renders the button with fake timers, so the message's two seconds can be skipped.
 * @param text what the button copies
 * @returns the user and a function to render again with other text
 */
function setup(text = "كَتَبَ"): {
  user: ReturnType<typeof userEvent.setup>;
  again: (nextText: string) => void;
} {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
  const view = render(
    <ToastProvider>
      <CopyButton text={text} label={LABEL} />
    </ToastProvider>,
  );
  return {
    user,
    again: (nextText) =>
      view.rerender(
        <ToastProvider>
          <CopyButton text={nextText} label={LABEL} />
        </ToastProvider>,
      ),
  };
}

describe("CopyButton", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  test("is a button named for what it copies, with a 44px target", () => {
    setup();
    const button = screen.getByRole("button", { name: LABEL });
    expect(button).toHaveClass("size-11");
  });

  test("copies the text and says so, then goes quiet", async () => {
    const { user } = setup();
    await user.click(screen.getByRole("button", { name: LABEL }));
    expect(await navigator.clipboard.readText()).toBe("كَتَبَ");
    expect(status()).toHaveTextContent("Copied");
    expect(
      screen
        .getByRole("button", { name: LABEL })
        .querySelector(".lucide-check"),
    ).not.toBeNull();
    act(() => {
      vi.advanceTimersByTime(2400);
    });
    expect(status()).toBeEmptyDOMElement();
  });

  test("a second press restarts the clock", async () => {
    const { user } = setup();
    const button = screen.getByRole("button", { name: LABEL });
    await user.click(button);
    act(() => {
      vi.advanceTimersByTime(1500);
    });
    await user.click(button);
    act(() => {
      vi.advanceTimersByTime(1500);
    });
    // 3 seconds since the first press, but only 1.5 since the second
    expect(status()).toHaveTextContent("Copied");
    act(() => {
      vi.advanceTimersByTime(900);
    });
    expect(status()).toBeEmptyDOMElement();
  });

  test("says what to do when the browser refuses the copy", async () => {
    const { user } = setup();
    vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(
      new Error("denied"),
    );
    await user.click(screen.getByRole("button", { name: LABEL }));
    expect(status()).toHaveTextContent(
      "Couldn't copy. Select the word and copy it instead.",
    );
  });

  test("says the same when there is no clipboard at all", async () => {
    const { user } = setup();
    const original = Object.getOwnPropertyDescriptor(navigator, "clipboard");
    Object.defineProperty(navigator, "clipboard", {
      value: undefined,
      configurable: true,
    });
    try {
      await user.click(screen.getByRole("button", { name: LABEL }));
      expect(status()).toHaveTextContent("Couldn't copy.");
    } finally {
      if (original !== undefined) {
        Object.defineProperty(navigator, "clipboard", original);
      }
    }
  });

  test("a message does not follow the button to other text", async () => {
    const { user, again } = setup();
    await user.click(screen.getByRole("button", { name: LABEL }));
    expect(status()).toHaveTextContent("Copied");
    again("كُتُب");
    // the chip leaves, then its text is emptied
    await waitFor(() => expect(status()).toBeEmptyDOMElement());
  });
});
