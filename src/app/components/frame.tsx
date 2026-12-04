import { cn } from "cn";
import type { ReactNode } from "react";
import { Link } from "react-router";
import { Arabic } from "@/components/arabic";
import { BottomBar } from "@/components/bottom-bar";
import { EmptyState } from "@/components/empty-state";
import { Transliteration } from "@/components/transliteration";
import { Wordmark } from "@/components/wordmark";

type FrameProps = {
  /** the main pane (the only one on narrow screens). an empty state shows when there is none. */
  children?: ReactNode;
  /** the right pane on wide screens. an empty state shows when there is none. */
  secondary?: ReactNode;
  /** `panes` is the entry layout. `results` gives the content the whole width on wide screens and hides the pinned wordmark, for search results. */
  layout?: "panes" | "results";
};

/** keeps the last item clear of the floating bar */
const CLEAR_OF_BAR_CLASSES = "pb-[calc(8rem+env(safe-area-inset-bottom))]";

/**
 * a pane is its own containing block (`relative`). without it, absolutely positioned text inside it (the `sr-only` live regions) is placed
 * against the page instead, so on wide screens it sat below the window and made the whole page scrollable, and scrolling past the end of a
 * pane scrolled the page.
 */
const PANE_CLASSES = "relative md:min-h-0 md:overflow-y-auto";

/**
 * the frame every screen except landing sits in.
 * narrow: one scrolling column, wordmark scrolls away. wide: wordmark pinned, two panes that scroll on their own.
 * the switch is a css breakpoint, not device detection.
 * @param props the frame props
 * @param props.children the main pane
 * @param props.secondary the right pane
 * @param props.layout panes for entries, results for the full-width results columns
 * @returns the frame element
 */
export function Frame({
  children,
  secondary,
  layout = "panes",
}: FrameProps): React.JSX.Element {
  const isResults: boolean = layout === "results" && children !== undefined;
  return (
    <div
      className={cn(
        "flex min-h-dvh flex-col md:grid md:h-dvh",
        isResults
          ? "md:grid-rows-[minmax(0,1fr)]"
          : "md:grid-rows-[auto_minmax(0,1fr)]",
      )}
    >
      <header
        className={cn(
          "flex justify-center py-7 [view-transition-name:site-header]",
          isResults && "md:hidden",
        )}
      >
        <Link to="/" aria-label="rhizai, back to the start">
          <Wordmark size="header" />
        </Link>
      </header>
      <main
        className={cn(
          "flex-1 md:grid md:min-h-0",
          isResults ? "md:grid-cols-1" : "md:grid-cols-2",
        )}
      >
        <section
          aria-label={isResults ? "Search results" : "Entry"}
          className={`${CLEAR_OF_BAR_CLASSES} ${PANE_CLASSES}`}
        >
          {children ?? (
            <EmptyState
              title="Nothing here yet"
              hint="Search for an Arabic or English word to get started."
            >
              {/* a sample so the reading mode is visible before lookup exists. بَحْث is "search", which suits a screen that waits for one. */}
              <div className="mt-6 flex flex-col items-center gap-1">
                <Arabic size="hero">بَحْث</Arabic>
                <Transliteration className="text-muted-foreground">
                  baḥth
                </Transliteration>
              </div>
            </EmptyState>
          )}
        </section>
        {!isResults && (
          <section
            aria-label="Root and pattern"
            className={`${CLEAR_OF_BAR_CLASSES} ${PANE_CLASSES} hidden border-border md:block md:border-s`}
          >
            {secondary ?? (
              <EmptyState
                title="No root or pattern yet"
                hint="Pick a word and its root and pattern will show up here."
              />
            )}
          </section>
        )}
      </main>
      <BottomBar />
    </div>
  );
}
