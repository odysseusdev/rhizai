import { useSyncExternalStore } from "react";

/** the width the frame switches to two panes at. it is tailwind's `md` (48rem), the same breakpoint the css uses. */
export const WIDE_QUERY = "(min-width: 48rem)";

/**
 * subscribes to the wide-screen query.
 * @param onChange called when the screen crosses the breakpoint
 * @returns a function that stops listening
 */
function subscribe(onChange: () => void): () => void {
  const query: MediaQueryList = window.matchMedia(WIDE_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/**
 * says whether the screen is wide enough for two panes. this is a width query and not device detection. the layout itself
 * still switches in css. this exists for the one thing css cannot do, which is picking what goes in the left pane.
 * @returns true at or above the wide breakpoint, and it updates when the window is resized across it
 */
export function useIsWide(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(WIDE_QUERY).matches,
    () => false,
  );
}
