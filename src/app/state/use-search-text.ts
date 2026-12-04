import { useCallback, useEffect, useRef } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router";

/** the address results live at */
export const SEARCH_PATH = "/search";

/**
 * builds the address for a search.
 * @param text what was searched
 * @returns the address, with no query string when the text is empty
 */
export function searchPath(text: string): string {
  return text === ""
    ? SEARCH_PATH
    : `${SEARCH_PATH}?q=${encodeURIComponent(text)}`;
}

/**
 * the search text lives in the address (`?q=`), so a search can be reloaded, shared and reached with the back button.
 * from any other screen, typing opens the results screen and adds one history entry. once on it, each change replaces
 * that entry, so going back leaves the results and does not walk back through every keystroke.
 * @returns the text in the address, and a function that changes it
 */
export function useSearchText(): {
  text: string;
  setText: (next: string) => void;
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
    (next: string): void => {
      if (pathname === SEARCH_PATH || hasPushed.current) {
        navigate(searchPath(next), {
          replace: true,
          state: { keepFocus: true },
        });
      } else {
        hasPushed.current = true;
        // the pill on the results screen is a new element, so it needs to know to take focus
        navigate(searchPath(next), { state: { keepFocus: true } });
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
