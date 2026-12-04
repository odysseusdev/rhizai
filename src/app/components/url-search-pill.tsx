import { type ComponentProps, useEffect, useState } from "react";
import { useLocation } from "react-router";
import { useRequestDictionary } from "@/data/dictionary-provider";
import { useSearchText, wantsSearchFocus } from "@/state/use-search-text";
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
      onValueChange={(next) => {
        setDraft(next);
        requestDictionary();
        setText(next);
      }}
    />
  );
}
