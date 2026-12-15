import { cn } from "cn";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { DictionaryData } from "../../lib/schema";
import type { ResultFilter } from "../../lib/search/result-filter";
import type { SearchResults } from "../../lib/search/search-dictionary";
import { EmptyState } from "./empty-state";
import { QueryText } from "./query-text";
import { ResultFilterChips } from "./result-filter-chips";
import { PatternResultRow, RootResultRow, WordResultRow } from "./result-row";

/** how many rows a picked group lists to start with, and how many more each press of Show more adds */
export const SHOW_MORE_STEP: number = 25;

type ResultsViewProps = {
  results: SearchResults;
  data: DictionaryData;
  /** the group picked with a chip, or `all` */
  filter: ResultFilter;
  /** called with the chip the user picked */
  onFilterChange: (next: ResultFilter) => void;
};

/** how far the picked group has been expanded, for the search and filter it was expanded under */
type Expansion = {
  key: string;
  pages: number;
};

type GroupProps = {
  heading: string;
  /** a small note after the heading, such as "in these results" */
  note?: string;
  count: number;
  children: ReactNode;
  /** what a wide column says when it has nothing in it */
  emptyText: string;
  /** whether a chip picked this group, so it is always shown, even with nothing in it */
  picked?: boolean;
  /** what goes under the list, such as the Show more button */
  footer?: ReactNode;
};

type ListFooterProps = {
  /** the group's name in the sentence, such as "words" */
  label: string;
  /** how many rows are listed now */
  listed: number;
  /** how many rows the search kept for this group, which Show more can reach */
  loaded: number;
  /** how many results the group found */
  total: number;
  /** whether the total is at least that many */
  totalIsLowerBound: boolean;
  /** called when the user asks for more, with how many rows were listed */
  onShowMore: (listedBefore: number) => void;
};

/**
 * what sits under a picked group's list: how many are listed of how many were found, and a button for the next page.
 * at the limit of what the search kept it says to narrow the search instead.
 * @param props the footer props
 * @param props.label the group's name
 * @param props.listed how many rows are listed
 * @param props.loaded how many rows can be reached
 * @param props.total how many the group found
 * @param props.totalIsLowerBound whether the total is a lower bound
 * @param props.onShowMore called when the button is pressed
 * @returns the footer, or null when everything found is listed
 */
function ListFooter({
  label,
  listed,
  loaded,
  total,
  totalIsLowerBound,
  onShowMore,
}: ListFooterProps): React.JSX.Element | null {
  if (total <= listed) {
    return null;
  }
  const atLimit: boolean = listed >= loaded;
  return (
    <div className="flex flex-col items-center gap-2 pt-1 text-center">
      <p className="text-sm text-muted-foreground">
        Showing {listed} of {total}
        {totalIsLowerBound ? "+" : ""} {label}.
        {atLimit && " Try a more specific search to narrow them."}
      </p>
      {!atLimit && (
        <Button
          variant="outline"
          className="h-11 px-6"
          data-show-more
          onClick={() => onShowMore(listed)}
        >
          Show {Math.min(SHOW_MORE_STEP, loaded - listed)} more
        </Button>
      )}
    </div>
  );
}

/**
 * one group of results. on narrow screens a group with nothing in it is left out. on wide screens its column stays
 * in place with a muted dashed box, so the three columns do not jump around while typing.
 * @param props the group props
 * @param props.heading the group's heading
 * @param props.note a note after the heading
 * @param props.count how many results the group has
 * @param props.children the rows
 * @param props.emptyText what the empty column says
 * @param props.picked whether a chip picked this group, so it stays even when empty
 * @param props.footer what goes under the list
 * @returns the group section
 */
function Group({
  heading,
  note,
  count,
  children,
  emptyText,
  picked = false,
  footer,
}: GroupProps): React.JSX.Element {
  const headingId: string = `results-${heading.toLowerCase()}`;
  return (
    <section
      aria-labelledby={headingId}
      className={cn(
        "flex flex-col gap-2",
        count === 0 && !picked && "hidden md:flex",
      )}
    >
      <h2
        id={headingId}
        className="flex items-baseline justify-between text-xs font-medium tracking-wider text-muted-foreground uppercase"
      >
        <span>
          {heading}
          {note !== undefined && (
            <span className="font-normal normal-case"> · {note}</span>
          )}
        </span>
        <span>{count}</span>
      </h2>
      {count > 0 ? (
        <ul className="overflow-hidden rounded-xl border border-border bg-card">
          {children}
        </ul>
      ) : (
        <p className="rounded-xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
          {emptyText}
        </p>
      )}
      {footer}
    </section>
  );
}

/**
 * the results for a search: chips, a count line, then words, roots and patterns. one column on narrow screens, three on wide.
 * a chip picks one group, which is then listed on its own, a page at a time. with nothing found it says so and suggests what to try.
 * @param props the view props
 * @param props.results what the search found
 * @param props.data the dictionary the ids point into
 * @param props.filter the group picked with a chip, or `all`
 * @param props.onFilterChange called when another chip is picked
 * @returns the results element
 */
export function ResultsView({
  results,
  data,
  filter,
  onFilterChange,
}: ResultsViewProps): React.JSX.Element {
  // how far the picked group has been expanded. it starts again when the search or the chip changes, and it is
  // not kept in the address.
  const [expansion, setExpansion] = useState<Expansion>({ key: "", pages: 1 });
  const expansionKey: string = `${results.query}|${filter}`;
  const pages: number = expansion.key === expansionKey ? expansion.pages : 1;
  const shownCount: number = SHOW_MORE_STEP * pages;
  // where focus goes when the Show more button is pressed for the last time and leaves the page
  const pickedColumn: React.RefObject<HTMLDivElement | null> =
    useRef<HTMLDivElement>(null);
  const focusRowAfter: React.RefObject<number | null> = useRef<number | null>(
    null,
  );
  /**
   * lists the next page of the picked group, and remembers where focus should go if the button leaves.
   * @param listedBefore how many rows were listed before this press
   */
  function showMore(listedBefore: number): void {
    focusRowAfter.current = listedBefore;
    setExpansion({ key: expansionKey, pages: pages + 1 });
  }
  // runs after every render, but only does anything straight after Show more was pressed
  useEffect(() => {
    const index: number | null = focusRowAfter.current;
    focusRowAfter.current = null;
    const column: HTMLDivElement | null = pickedColumn.current;
    if (index === null || column === null) {
      return;
    }
    // while the button is still there, focus stays on it. once it has gone, the first new row takes focus,
    // so focus is not lost to the page.
    if (column.querySelector("[data-show-more]") === null) {
      column.querySelectorAll("li")[index]?.querySelector("a")?.focus();
    }
  });

  // patterns that only came from the matched words are context, not results of their own
  const patternResults: number =
    results.patternsFrom === "query" ? results.patternTotal : 0;
  const total: number = results.wordTotal + results.rootTotal + patternResults;

  if (total === 0 && results.patterns.length === 0) {
    return (
      <EmptyState
        title={`No matches for “${results.query}”`}
        hint="Check the spelling, or try one word at a time."
      />
    );
  }

  const countText: string = `${total}${results.totalsAreLowerBounds ? "+" : ""} ${total === 1 && !results.totalsAreLowerBounds ? "result" : "results"} for`;
  const isFiltered: boolean = filter !== "all";

  /**
   * the rows of a group that is listed in full, cut to the page the user has reached when its chip is picked.
   * @param picked the filter value that picks this group
   * @param items the rows the search kept for the group
   * @returns the rows to list
   */
  function listed<Item>(picked: ResultFilter, items: Item[]): Item[] {
    return filter === picked ? items.slice(0, shownCount) : items;
  }

  /**
   * the footer of a group, only when its chip is picked.
   * @param picked the filter value that picks this group
   * @param label the group's name in the sentence
   * @param loaded how many rows the search kept for it
   * @param groupTotal how many it found
   * @param isLowerBound whether the total is a lower bound
   * @returns the footer, or undefined
   */
  function footerFor(
    picked: ResultFilter,
    label: string,
    loaded: number,
    groupTotal: number,
    isLowerBound: boolean,
  ): ReactNode {
    return filter === picked ? (
      <ListFooter
        label={label}
        listed={Math.min(shownCount, loaded)}
        loaded={loaded}
        total={groupTotal}
        totalIsLowerBound={isLowerBound}
        onShowMore={showMore}
      />
    ) : undefined;
  }

  const pickedGroup:
    | { label: string; found: number; loaded: number }
    | undefined =
    filter === "words"
      ? {
          label: "words",
          found: results.wordTotal,
          loaded: results.words.length,
        }
      : filter === "roots"
        ? {
            label: "roots",
            found: results.rootTotal,
            loaded: results.roots.length,
          }
        : filter === "patterns"
          ? {
              label: "patterns",
              found: results.patternTotal,
              loaded: results.patterns.length,
            }
          : undefined;
  const pickedListed: number =
    pickedGroup === undefined ? 0 : Math.min(shownCount, pickedGroup.loaded);
  // stays in the page when the chip or the page changes, so screen readers hear what is listed now
  const liveText: string =
    pickedGroup === undefined
      ? "Showing all results"
      : pickedGroup.found > pickedListed
        ? `Showing ${pickedListed} of ${pickedGroup.found}${filter === "words" && results.totalsAreLowerBounds ? "+" : ""} ${pickedGroup.label}`
        : `Showing ${pickedGroup.found} ${pickedGroup.found === 1 ? pickedGroup.label.replace(/s$/, "") : pickedGroup.label}`;

  const wordsGroup: React.JSX.Element = (
    <Group
      heading="Words"
      count={results.wordTotal}
      emptyText="No words"
      picked={isFiltered}
      footer={footerFor(
        "words",
        "words",
        results.words.length,
        results.wordTotal,
        results.totalsAreLowerBounds,
      )}
    >
      {listed("words", results.words).map((word) => {
        const lemma = data.lemmas[word.lemmaId];
        if (lemma === undefined) {
          return null;
        }
        const labelId: number | undefined = word.matchedForm?.labelId;
        return (
          <WordResultRow
            key={word.lemmaId}
            lemma={lemma}
            lemmaId={word.lemmaId}
            searchText={results.query}
            formLabel={labelId === undefined ? undefined : data.labels[labelId]}
          />
        );
      })}
    </Group>
  );
  const rootsGroup: React.JSX.Element = (
    <Group
      heading="Roots"
      count={results.rootTotal}
      emptyText="No roots"
      picked={isFiltered}
      footer={footerFor(
        "roots",
        "roots",
        results.roots.length,
        results.rootTotal,
        false,
      )}
    >
      {listed("roots", results.roots).map((rootResult) => {
        const root = data.roots[rootResult.rootId];
        return root === undefined ? null : (
          <RootResultRow
            key={rootResult.rootId}
            root={root}
            rootId={rootResult.rootId}
            searchText={results.query}
          />
        );
      })}
    </Group>
  );
  const patternsGroup: React.JSX.Element = (
    <Group
      heading="Patterns"
      note={results.patternsFrom === "words" ? "in these results" : undefined}
      count={results.patternTotal}
      emptyText="No patterns"
      picked={isFiltered}
      footer={footerFor(
        "patterns",
        "patterns",
        results.patterns.length,
        results.patternTotal,
        false,
      )}
    >
      {listed("patterns", results.patterns).map((patternResult) => {
        const pattern = data.patterns[patternResult.patternId];
        return pattern === undefined ? null : (
          <PatternResultRow
            key={patternResult.patternId}
            pattern={pattern}
            patternId={patternResult.patternId}
            searchText={results.query}
            example={
              patternResult.exampleLemmaId === undefined
                ? undefined
                : data.lemmas[patternResult.exampleLemmaId]
            }
          />
        );
      })}
    </Group>
  );

  return (
    <div className="flex flex-col gap-6 px-4 pt-6 pb-4 md:px-12">
      <h1 className="sr-only">Search results</h1>
      {/* announced to screen readers but not shown, so the results keep the screen */}
      <p role="status" className="sr-only">
        {countText} <QueryText query={results.query} />
      </p>
      {/* what the chips are showing now. a separate line, so the count line above stays about the whole search */}
      <p aria-live="polite" className="sr-only">
        {liveText}
      </p>
      <ResultFilterChips
        filter={filter}
        onChange={onFilterChange}
        counts={{
          words: results.wordTotal,
          roots: results.rootTotal,
          patterns: results.patternTotal,
        }}
        wordsAreLowerBound={results.totalsAreLowerBounds}
      />
      {filter === "all" ? (
        <div className="flex flex-col gap-6 md:grid md:grid-cols-3 md:items-start md:gap-6">
          {wordsGroup}
          {rootsGroup}
          {patternsGroup}
        </div>
      ) : (
        <div
          ref={pickedColumn}
          className="mx-auto flex w-full max-w-2xl flex-col gap-6"
        >
          {filter === "words"
            ? wordsGroup
            : filter === "roots"
              ? rootsGroup
              : patternsGroup}
        </div>
      )}
    </div>
  );
}
