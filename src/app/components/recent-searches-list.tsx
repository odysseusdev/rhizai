import { cn } from "cn";
import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { useRecentSearches } from "@/state/recent-searches-provider";
import { useSearchDraft } from "@/state/search-draft-provider";
import { useIsWide } from "@/state/use-is-wide";
import { SEARCH_INPUT_ID } from "@/state/use-search-shortcut";
import { QueryText } from "./query-text";

type RecentSearchesListProps = Omit<ComponentProps<"section">, "children">;

/**
 * the searches this person ran lately, newest first, as buttons. pressing one runs it again in the pill. a button clears the list
 * and, on wide screens, hands focus to the pill, since the button it was on is gone. it draws nothing when there are none.
 * @param props the section props
 * @param props.className extra classes
 * @returns the list, or nothing when empty
 */
export function RecentSearchesList({
  className,
  ...props
}: RecentSearchesListProps): React.JSX.Element | null {
  const { recents, clearRecents } = useRecentSearches();
  const { setDraft } = useSearchDraft();
  const isWide: boolean = useIsWide();

  if (recents.length === 0) {
    return null;
  }
  return (
    <section
      aria-labelledby="recent-searches-heading"
      className={cn("flex flex-col gap-2", className)}
      {...props}
    >
      <div className="flex items-baseline justify-between">
        <h2
          id="recent-searches-heading"
          className="text-xs font-medium tracking-wider text-muted-foreground uppercase"
        >
          Recent searches
        </h2>
        <Button
          variant="link"
          size="sm"
          aria-label="Clear recent searches"
          className="text-muted-foreground"
          onClick={() => {
            clearRecents();
            // the button is about to go, so focus moves to the pill. not on a phone, where it would raise the keyboard
            // over a screen the person only wanted to tidy.
            if (isWide) {
              document.getElementById(SEARCH_INPUT_ID)?.focus();
            }
          }}
        >
          Clear
        </Button>
      </div>
      <ul className="overflow-hidden rounded-xl border border-border bg-card">
        {recents.map((recent) => (
          <li key={recent} className="border-border not-last:border-b">
            <Button
              variant="ghost"
              className="h-auto min-h-11 w-full justify-start rounded-none px-4 py-2 font-normal"
              onClick={() => setDraft(recent)}
            >
              <QueryText query={recent} size="ui" />
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}
