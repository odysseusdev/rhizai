import type { ComponentProps } from "react";
import { useLocation, useNavigate } from "react-router";
import {
  useDictionaryState,
  useRequestDictionary,
} from "@/data/dictionary-provider";
import { wordPath } from "@/routes/entry-paths";
import { useSearchDraft } from "@/state/search-draft-provider";
import { useIsWide } from "@/state/use-is-wide";
import { wantsSearchFocus } from "@/state/use-search-text";
import { searchDictionary } from "../../lib/search/search-dictionary";
import { SearchPill } from "./search-pill";

type UrlSearchPillProps = Omit<
  ComponentProps<typeof SearchPill>,
  "value" | "onValueChange" | "focusOnMount"
>;

/**
 * the search pill wired to the address: its text is the `q` in the url, typing searches, and the dictionary starts
 * loading as soon as the pill takes focus. the text is the shared draft (see `SearchDraftProvider`), so it survives the swap
 * from the landing pill to the results pill and the caret never jumps.
 * on wide screens Escape clears the text and leaves the pill, and the pill lists its shortcut for assistive technology (see `useSearchShortcut`).
 * @param props the pill props
 * @returns the pill element
 */
export function UrlSearchPill(props: UrlSearchPillProps): React.JSX.Element {
  const { draft, setDraft } = useSearchDraft();
  const requestDictionary = useRequestDictionary();
  // read only: the landing pill must not fetch the dictionary until it takes focus or text
  const dictionary = useDictionaryState();
  const navigate = useNavigate();
  const { state } = useLocation();
  const isWide: boolean = useIsWide();

  return (
    <SearchPill
      {...props}
      value={draft}
      focusOnMount={wantsSearchFocus(state)}
      onFocus={requestDictionary}
      aria-keyshortcuts={isWide ? "Control+K Meta+K" : undefined}
      onKeyDown={(event) => {
        // Escape clears the pill and gives focus back to the page. it is wide only, where the shortcuts are.
        if (
          event.key === "Escape" &&
          isWide &&
          !event.nativeEvent.isComposing
        ) {
          event.preventDefault();
          // an empty pill has nothing to clear, and clearing from the landing screen would open the results screen
          if (draft !== "") {
            // not keeping focus: the address change would otherwise hand it straight back to the pill
            setDraft("", { keepFocus: false });
          }
          event.currentTarget.blur();
          return;
        }
        // Enter opens the word when what was typed is exactly one. with no exact word it does nothing, and the results stay.
        if (
          event.key !== "Enter" ||
          event.nativeEvent.isComposing ||
          dictionary.status !== "ready" ||
          draft.trim() === ""
        ) {
          return;
        }
        const exactLemmaId: number | undefined = searchDictionary(
          dictionary.data,
          dictionary.index,
          draft,
        ).exactLemmaId;
        if (exactLemmaId !== undefined) {
          event.currentTarget.blur();
          navigate(wordPath(exactLemmaId, draft.trim()));
        }
      }}
      onValueChange={(next) => {
        requestDictionary();
        setDraft(next);
      }}
    />
  );
}
