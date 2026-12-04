import { useEffect, useLayoutEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router";

/** how far each scroller was scrolled at an address */
type SavedScroll = {
  /** the window's scroll, for narrow screens */
  window: number;
  /** each pane's scroll, by its label, for wide screens where the panes scroll on their own */
  panes: Record<string, number>;
};

/** positions by history entry. memory only, so a reload finds nothing and starts at the top. */
const savedScroll: Map<string, SavedScroll> = new Map();

/** how many animation frames to keep trying to restore, while the rows are still arriving (about a second) */
const MAXIMUM_RESTORE_FRAMES = 60;

/** forgets every saved position. for tests. */
export function clearSavedScroll(): void {
  savedScroll.clear();
}

/**
 * puts a saved position back, trying each frame until the page is tall enough to reach it, so it never settles on a short page.
 * it stops as soon as the user scrolls themselves.
 * @param saved the positions to put back
 * @returns a function that stops it
 */
function restoreWhenReady(saved: SavedScroll): () => void {
  let frame = 0;
  let animation: number | undefined;
  let stopped = false;

  function stop(): void {
    stopped = true;
    if (animation !== undefined) {
      cancelAnimationFrame(animation);
    }
    for (const type of ["wheel", "touchstart", "keydown"]) {
      window.removeEventListener(type, stop);
    }
  }

  function attempt(): void {
    if (stopped) {
      return;
    }
    let done = true;
    if (Math.abs(window.scrollY - saved.window) > 1) {
      window.scrollTo(0, saved.window);
      done = Math.abs(window.scrollY - saved.window) <= 1;
    }
    for (const [label, top] of Object.entries(saved.panes)) {
      const pane: Element | undefined = [
        ...document.querySelectorAll("[aria-label]"),
      ].find((element) => element.getAttribute("aria-label") === label);
      if (pane !== undefined && Math.abs(pane.scrollTop - top) > 1) {
        pane.scrollTop = top;
        done = done && Math.abs(pane.scrollTop - top) <= 1;
      }
    }
    frame += 1;
    if (done || frame >= MAXIMUM_RESTORE_FRAMES) {
      stop();
      return;
    }
    animation = requestAnimationFrame(attempt);
  }

  for (const type of ["wheel", "touchstart", "keydown"]) {
    window.addEventListener(type, stop, { passive: true, once: true });
  }
  attempt();
  return stop;
}

/**
 * remembers how far the window and each pane were scrolled at every history entry, and puts it back when the user goes back or forward.
 * the router in use has no scroll restoration of its own, and the browser's own does not reach the wide panes or wait for rows to load.
 * a reload starts at the top, and a new address is left to the view that opens (see `useEntryFocus`).
 */
export function useScrollRestoration(): void {
  const { key } = useLocation();
  const navigationType = useNavigationType();
  const currentKey = useRef<string>(key);

  useEffect(() => {
    const previous: ScrollRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    return () => {
      window.history.scrollRestoration = previous;
    };
  }, []);

  useEffect(() => {
    /**
     * notes where the thing that scrolled is, against the current history entry.
     * @param event the scroll event, which does not bubble, so it is caught on the way down
     */
    function remember(event: Event): void {
      const entry: SavedScroll = savedScroll.get(currentKey.current) ?? {
        window: 0,
        panes: {},
      };
      if (event.target === document) {
        entry.window = window.scrollY;
      } else if (event.target instanceof HTMLElement) {
        const label: string | null = event.target.getAttribute("aria-label");
        if (label !== null) {
          entry.panes[label] = event.target.scrollTop;
        }
      }
      savedScroll.set(currentKey.current, entry);
    }
    document.addEventListener("scroll", remember, {
      capture: true,
      passive: true,
    });
    return () => document.removeEventListener("scroll", remember, true);
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: only a change of history entry restores. the navigation type belongs to that entry.
  useLayoutEffect(() => {
    currentKey.current = key;
    const saved: SavedScroll | undefined = savedScroll.get(key);
    if (navigationType !== "POP" || saved === undefined) {
      return;
    }
    return restoreWhenReady(saved);
  }, [key]);
}
