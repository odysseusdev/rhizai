import { type ComponentProps, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import {
  useRequestDictionary,
  useRequiredDictionary,
} from "@/data/dictionary-provider";
import { wordPath } from "@/routes/entry-paths";
import { useSearchText, wantsSearchFocus } from "@/state/use-search-text";
import { searchDictionary } from "../../lib/search/search-dictionary";
import { SearchPill } from "./search-pill";

type UrlSearchPillProps = Omit<
  ComponentProps<typeof SearchPill>,
  "value" | "onValueChange" | "focusOnMount"
>;

/**
 * the search pill wired to the address: its text is the `q` in the url, typing searches, and the dictionary starts
 * loading as soon as the pill takes focus. the text is kept in the pill as it is typed and only follows the address
 * when that changes from outside, such as the back button, so the caret never jumps.
 * @param props the pill props
 * @returns the pill element
 */
export function UrlSearchPill(props: UrlSearchPillProps): React.JSX.Element {
  const { text, setText } = useSearchText();
  const requestDictionary = useRequestDictionary();
  const dictionary = useRequiredDictionary();
  const navigate = useNavigate();
  const { state } = useLocation();
  const [draft, setDraft] = useState<string>(text);

  useEffect(() => {
    setDraft(text);
  }, [text]);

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
        setDraft(next);
        requestDictionary();
        setText(next);
      }}
    />
  );
}
