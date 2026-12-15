import { useCallback, useEffect, useRef } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router";
import type { ResultFilter } from "../../lib/search/result-filter";

/** the address results live at */
export const SEARCH_PATH = "/search";

/**
 * builds the address for a search.
 * @param text what was searched
 * @param filter the group picked with a chip. `all` leaves it out of the address.
 * @returns the address, with no query string when the text is empty
 */
export function searchPath(text: string, filter: ResultFilter = "all"): string {
  if (text === "") {
    return SEARCH_PATH;
  }
  const filterPart: string = filter === "all" ? "" : `&filter=${filter}`;
  return `${SEARCH_PATH}?q=${encodeURIComponent(text)}${filterPart}`;
}

/** options for changing the search text */
export type SetTextOptions = {
  /** whether the pill should take focus after the change. true by default, which is what typing and the clear button want. */
  keepFocus?: boolean;
};

/**
 * the search text lives in the address (`?q=`), so a search can be reloaded, shared and reached with the back button.
 * from any other screen, typing opens the results screen and adds one history entry. once on it, each change replaces
 * that entry, so going back leaves the results and does not walk back through every keystroke.
 * @returns the text in the address, and a function that changes it
 */
export function useSearchText(): {
  text: string;
  setText: (next: string, options?: SetTextOptions) => void;
} {
  const [parameters] = useSearchParams();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const text: string = parameters.get("q") ?? "";
  // fast typing can send a second key before the screen has re-rendered on the results address, so the
  // first push is remembered here and the keys after it replace that entry instead of pushing another
  const hasPushed = useRef<boolean>(false);

  useEffect(() => {
    if (pathname !== SEARCH_PATH) {
      hasPushed.current = false;
    }
  }, [pathname]);

  const setText = useCallback(
    (next: string, { keepFocus = true }: SetTextOptions = {}): void => {
      if (pathname === SEARCH_PATH || hasPushed.current) {
        navigate(searchPath(next), {
          replace: true,
          state: { keepFocus },
        });
      } else {
        hasPushed.current = true;
        // the pill on the results screen is a new element, so it needs to know to take focus
        navigate(searchPath(next), { state: { keepFocus } });
      }
    },
    [pathname, navigate],
  );

  return { text, setText };
}

/**
 * says whether the last navigation asked the search pill to take focus, which is what happens when someone types on the landing screen.
 * @param state the location state
 * @returns true when focus should move to the pill
 */
export function wantsSearchFocus(state: unknown): boolean {
  return (
    typeof state === "object" &&
    state !== null &&
    "keepFocus" in state &&
    state.keepFocus === true
  );
}
