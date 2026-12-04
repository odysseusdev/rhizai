import { type RefObject, useLayoutEffect, useRef } from "react";
import { useLocation } from "react-router";

/** things the user types in, where focus must never be taken away */
const FIELD_SELECTOR =
  "input, textarea, select, [contenteditable], [role='searchbox']";

/**
 * whether focus is in something the user types in, such as the search pill.
 * @returns true when focus should be left alone
 */
function isTyping(): boolean {
  const active: Element | null = document.activeElement;
  return active?.matches(FIELD_SELECTOR) === true;
}

type EntryFocusOptions = {
  /** the heading to focus. it needs `tabIndex={-1}` so it can take focus without joining the tab order. */
  heading: RefObject<HTMLElement | null>;
  /** which entry the heading is for. the move happens when this changes, and when the heading first appears. */
  entryKey: string;
  /** turns the move off, for a heading that should not take focus (the wide right pane's on opening) */
  enabled?: boolean;
  /** skip the move when the heading first appears, so only a later change of `entryKey` moves focus */
  skipFirstRun?: boolean;
};

/**
 * when an entry opens or changes, scrolls it to the top and moves focus to its heading so a screen reader announces it.
 * it does nothing on the first load of the page (the browser's own start is right) and while the user is typing in a field.
 * focus moves with `preventScroll`, so the page is not scrolled a second time.
 * @param options the heading, the entry it is for, and what to skip
 * @param options.heading the heading to focus
 * @param options.entryKey which entry it is for
 * @param options.enabled false to turn the move off
 * @param options.skipFirstRun skip the move when the heading first appears
 */
export function useEntryFocus({
  heading,
  entryKey,
  enabled = true,
  skipFirstRun = false,
}: EntryFocusOptions): void {
  // the first location of a page load has the key "default". a later one has its own key.
  const { key: locationKey } = useLocation();
  const isFirstRun = useRef<boolean>(true);
  const loadedHere = useRef<boolean>(locationKey === "default");

  // a layout effect, so focus moves in the same commit that shows the entry and never lands after the user has moved on
  // biome-ignore lint/correctness/useExhaustiveDependencies: the move is for a change of entry only, not of the options
  useLayoutEffect(() => {
    const isFirst: boolean = isFirstRun.current;
    isFirstRun.current = false;
    const element: HTMLElement | null = heading.current;
    if (
      !enabled ||
      element === null ||
      (isFirst && (skipFirstRun || loadedHere.current)) ||
      isTyping()
    ) {
      return;
    }
    // narrow screens scroll the window, wide screens scroll the pane the heading sits in
    window.scrollTo(0, 0);
    const pane: Element | null = element.closest("section");
    if (pane !== null) {
      pane.scrollTop = 0;
    }
    element.focus({ preventScroll: true });
  }, [entryKey]);
}
