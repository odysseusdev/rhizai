import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test } from "vitest";
import { stubViewportWidth } from "../test-utils/match-media";
import { SEARCH_INPUT_ID, useSearchShortcut } from "./use-search-shortcut";

/** @returns a page with the shortcut, the pill's input, another field and a button */
function Page({
  withDialog = false,
}: {
  withDialog?: boolean;
}): React.JSX.Element {
  useSearchShortcut();
  return (
    <div>
      <button type="button">somewhere else</button>
      <input id={SEARCH_INPUT_ID} aria-label="search" defaultValue="كتب" />
      <input aria-label="other field" />
      {withDialog && <div role="dialog">open</div>}
    </div>
  );
}

/** @returns a page with the shortcut and no search input */
function PageWithoutPill(): React.JSX.Element {
  useSearchShortcut();
  return <p>no pill</p>;
}

describe("useSearchShortcut", () => {
  test("Ctrl+K focuses the search input from the page, caret at the end", async () => {
    stubViewportWidth(1200);
    const user = userEvent.setup();
    render(<Page />);
    await user.click(screen.getByRole("button", { name: "somewhere else" }));
    await user.keyboard("{Control>}k{/Control}");
    const input = screen.getByRole("textbox", {
      name: "search",
    }) as HTMLInputElement; // a real element, the role query returns the base type
    expect(input).toHaveFocus();
    expect([input.selectionStart, input.selectionEnd]).toEqual([3, 3]);
  });

  test("Cmd+K works the same", async () => {
    stubViewportWidth(1200);
    const user = userEvent.setup();
    render(<Page />);
    await user.keyboard("{Meta>}k{/Meta}");
    expect(screen.getByRole("textbox", { name: "search" })).toHaveFocus();
  });

  test("works from another field", async () => {
    stubViewportWidth(1200);
    const user = userEvent.setup();
    render(<Page />);
    await user.click(screen.getByRole("textbox", { name: "other field" }));
    await user.keyboard("{Control>}k{/Control}");
    expect(screen.getByRole("textbox", { name: "search" })).toHaveFocus();
  });

  test("stops the browser's own binding when focus moves", () => {
    stubViewportWidth(1200);
    render(<Page />);
    const event = new KeyboardEvent("keydown", {
      key: "k",
      ctrlKey: true,
      cancelable: true,
      bubbles: true,
    });
    document.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
  });

  test("a plain slash is just a character", async () => {
    stubViewportWidth(1200);
    const user = userEvent.setup();
    render(<Page />);
    await user.click(screen.getByRole("button", { name: "somewhere else" }));
    await user.keyboard("/");
    expect(screen.getByRole("textbox", { name: "search" })).not.toHaveFocus();
  });

  test("other modifiers or letters do nothing", async () => {
    stubViewportWidth(1200);
    const user = userEvent.setup();
    render(<Page />);
    await user.keyboard("{Control>}j{/Control}");
    await user.keyboard("{Control>}{Shift>}k{/Shift}{/Control}");
    await user.keyboard("k");
    expect(screen.getByRole("textbox", { name: "search" })).not.toHaveFocus();
  });

  test("does nothing while a modal or the menu is open", async () => {
    stubViewportWidth(1200);
    const user = userEvent.setup();
    render(<Page withDialog />);
    await user.keyboard("{Control>}k{/Control}");
    expect(screen.getByRole("textbox", { name: "search" })).not.toHaveFocus();
  });

  test("does nothing while an input method is composing", () => {
    stubViewportWidth(1200);
    render(<Page />);
    const event = new KeyboardEvent("keydown", {
      key: "k",
      ctrlKey: true,
      isComposing: true,
      cancelable: true,
      bubbles: true,
    });
    document.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
    expect(screen.getByRole("textbox", { name: "search" })).not.toHaveFocus();
  });

  test("does nothing on a narrow screen, and leaves the browser's binding alone", () => {
    stubViewportWidth(500);
    render(<Page />);
    const event = new KeyboardEvent("keydown", {
      key: "k",
      ctrlKey: true,
      cancelable: true,
      bubbles: true,
    });
    document.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
    expect(screen.getByRole("textbox", { name: "search" })).not.toHaveFocus();
  });

  test("with no search input on the page it does nothing and does not stop the key", () => {
    stubViewportWidth(1200);
    render(<PageWithoutPill />);
    const event = new KeyboardEvent("keydown", {
      key: "k",
      metaKey: true,
      cancelable: true,
      bubbles: true,
    });
    document.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
  });
});
