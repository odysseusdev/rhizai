import type { ComponentProps } from "react";
import { useLocation, useNavigate } from "react-router";
import {
  useRequestDictionary,
  useRequiredDictionary,
} from "@/data/dictionary-provider";
import { wordPath } from "@/routes/entry-paths";
import { useSearchDraft } from "@/state/search-draft-provider";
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
 * @param props the pill props
 * @returns the pill element
 */
export function UrlSearchPill(props: UrlSearchPillProps): React.JSX.Element {
  const { draft, setDraft } = useSearchDraft();
  const requestDictionary = useRequestDictionary();
  const dictionary = useRequiredDictionary();
  const navigate = useNavigate();
  const { state } = useLocation();

  return (
    <SearchPill
      {...props}
      value={draft}
      focusOnMount={wantsSearchFocus(state)}
      onFocus={requestDictionary}
      onKeyDown={(event) => {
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
