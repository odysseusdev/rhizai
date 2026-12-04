import { useEffect } from "react";
import { useIsWide } from "./use-is-wide";

/** the id on the search pill's input. only one pill is on screen at a time (landing, or the bottom bar). */
export const SEARCH_INPUT_ID = "search-input";

/**
 * says whether a key press is Cmd+K (Mac) or Ctrl+K (everywhere else), with no other modifier.
 * @param event the key press
 * @returns true for the focus-search shortcut
 */
function isSearchShortcut(event: KeyboardEvent): boolean {
  return (
    event.key.toLowerCase() === "k" &&
    (event.metaKey || event.ctrlKey) &&
    !event.altKey &&
    !event.shiftKey
  );
}

/**
 * says whether a modal or popover is open. Base UI gives both the `dialog` role while they are mounted.
 * @returns true when one is open
 */
function isOverlayOpen(): boolean {
  return document.querySelector('[role="dialog"]') !== null;
}

/**
 * Cmd or Ctrl plus K moves focus to the search pill, on wide screens only. it works from anywhere, including another field, but not
 * while a modal or the menu is open, and not while an input method is composing text. the browser's own binding for the key is
 * stopped only when focus actually moves. there is deliberately no single-key shortcut such as `/`, so every printable key still types.
 */
export function useSearchShortcut(): void {
  const isWide: boolean = useIsWide();

  useEffect(() => {
    if (!isWide) {
      return;
    }

    /**
     * handles one key press on the page.
     * @param event the key press
     */
    function handleKeyDown(event: KeyboardEvent): void {
      if (event.isComposing || !isSearchShortcut(event) || isOverlayOpen()) {
        return;
      }
      const input: HTMLElement | null =
        document.getElementById(SEARCH_INPUT_ID);
      if (!(input instanceof HTMLInputElement)) {
        return;
      }
      event.preventDefault();
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isWide]);
}
