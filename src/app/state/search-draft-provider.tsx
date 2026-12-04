import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { useLocation } from "react-router";
import { startFirstSearchMotion } from "./first-search-motion";
import { type SetTextOptions, useSearchText } from "./use-search-text";

type SearchDraftContextValue = {
  /** the text as typed so far, which can be ahead of the address while the screen is changing */
  draft: string;
  /** changes the text, and the address with it. pass `keepFocus: false` when the pill should not take focus after, as Escape does. */
  setDraft: (next: string, options?: SetTextOptions) => void;
};

const SearchDraftContext = createContext<SearchDraftContextValue | null>(null);

type SearchDraftProviderProps = {
  children: ReactNode;
};

/**
 * holds the text being typed for every search pill, above the screens. typing on the landing screen swaps to a new pill on
 * the results screen, and the text lived in each pill, so keys typed during the swap landed in a pill that was about to go
 * and letters were lost. now every pill shows this one draft.
 * the address still carries the text (so a search can be reloaded and reached with the back button), and the draft follows
 * it only when it changes from outside, such as the back button. an address change that is one of our own earlier keystrokes
 * arriving late is ignored, so it cannot put the draft back a letter or two.
 * @param props the provider props
 * @param props.children the app
 * @returns the provider element
 */
export function SearchDraftProvider({
  children,
}: SearchDraftProviderProps): React.JSX.Element {
  const { text, setText } = useSearchText();
  const { pathname } = useLocation();
  const [draft, setDraftState] = useState<string>(text);
  const latestDraft = useRef<string>(text);
  // the texts we have written to the address that it may not have caught up with yet
  const inFlight = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (text === latestDraft.current) {
      inFlight.current.clear();
      return;
    }
    if (inFlight.current.has(text)) {
      return;
    }
    latestDraft.current = text;
    setDraftState(text);
  }, [text]);

  /**
   * changes the text everywhere: the draft now, the address too.
   * @param next the new text
   * @param options whether the pill keeps focus after the change
   */
  function setDraft(next: string, options?: SetTextOptions): void {
    latestDraft.current = next;
    inFlight.current.add(next);
    setDraftState(next);
    // the first letter on the landing screen moves to the results, with a short animation. later letters do not.
    if (pathname === "/" && next !== "") {
      startFirstSearchMotion();
    }
    setText(next, options);
  }

  return (
    <SearchDraftContext.Provider value={{ draft, setDraft }}>
      {children}
    </SearchDraftContext.Provider>
  );
}

/**
 * the text being typed in the search pill, shared by every pill.
 * @returns the draft and a function that changes it
 */
export function useSearchDraft(): SearchDraftContextValue {
  const value: SearchDraftContextValue | null = useContext(SearchDraftContext);
  if (value === null) {
    throw new Error("useSearchDraft needs a SearchDraftProvider above it");
  }
  return value;
}
