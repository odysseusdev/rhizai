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

/** how many rows each group lists in the all view to start with */
export const DEFAULT_LISTED: number = 5;

/** how many rows a picked group lists to start with, and how many more each press of its Show more adds */
export const PICKED_STEP: number = 25;

/** how many more rows each press of Show more adds to a column of the all view on a wide screen */
export const WIDE_STEP: number = 10;

/** the three groups of results */
type GroupKey = "words" | "roots" | "patterns";

type ResultsViewProps = {
  results: SearchResults;
  data: DictionaryData;
  /** the group picked with a chip, or `all` */
  filter: ResultFilter;
  /** called with the chip the user picked */
  onFilterChange: (next: ResultFilter) => void;
};

/** how far the groups have been expanded, for the search and filter they were expanded under */
type Expansion = {
  key: string;
  /** pages of the picked group, which lists a page at a time */
  pages: number;
  /** presses of Show more in each column of the all view on a wide screen */
  columnPresses: Record<GroupKey, number>;
  /** the group whose Show more was pressed last, so screen readers hear its new count */
  lastGroup?: GroupKey;
};

/** a row that should take focus once Show more has gone, because its button was pressed for the last time */
type FocusTarget = {
  group: GroupKey;
  /** how many rows were listed before the press, which is the place of the first new row */
  index: number;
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
  /** how many rows one press adds */
  step: number;
  /** whether the footer is left out on narrow screens, where the all view only gives an overview */
  wideOnly: boolean;
  /** called when the user asks for more, with how many rows were listed */
  onShowMore: (listedBefore: number) => void;
};

/**
 * what sits under a group's list: how many are listed of how many were found, and a button for the next rows.
 * at the limit of what the search kept it says to narrow the search instead.
 * @param props the footer props
 * @param props.label the group's name
 * @param props.listed how many rows are listed
 * @param props.loaded how many rows can be reached
 * @param props.total how many the group found
 * @param props.totalIsLowerBound whether the total is a lower bound
 * @param props.step how many rows one press adds
 * @param props.wideOnly whether the footer only shows on wide screens
 * @param props.onShowMore called when the button is pressed
 * @returns the footer, or null when everything found is listed
 */
function ListFooter({
  label,
  listed,
  loaded,
  total,
  totalIsLowerBound,
  step,
  wideOnly,
  onShowMore,
}: ListFooterProps): React.JSX.Element | null {
  if (total <= listed) {
    return null;
  }
  const atLimit: boolean = listed >= loaded;
  return (
    <div
      className={cn(
        "flex-col items-center gap-2 pt-1 text-center",
        wideOnly ? "hidden md:flex" : "flex",
      )}
    >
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
          Show {Math.min(step, loaded - listed)} more
        </Button>
      )}
    </div>
  );
}

/**
 * one group of results. on narrow screens a group with nothing in it is left out. on wide screens its column stays
 * in place with a muted dashed box, so the columns do not jump around while typing.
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
 * the results for a search: chips, a count line, then words, roots and patterns. one column on narrow screens. on wide
 * screens two: words on the left, roots and patterns one under the other on the right. each group has its own Show more there. a chip picks one group, which is then listed on its own, a page at a time.
 * with nothing found it says so and suggests what to try.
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
  // how far the groups have been expanded. it starts again when the search or the chip changes, and it is
  // not kept in the address.
  const expansionKey: string = `${results.query}|${filter}`;
  const [stored, setExpansion] = useState<Expansion>({
    key: "",
    pages: 1,
    columnPresses: { words: 0, roots: 0, patterns: 0 },
  });
  const expansion: Expansion =
    stored.key === expansionKey
      ? stored
      : {
          key: expansionKey,
          pages: 1,
          columnPresses: { words: 0, roots: 0, patterns: 0 },
        };
  const viewRoot: React.RefObject<HTMLDivElement | null> =
    useRef<HTMLDivElement>(null);
  // where focus goes when a Show more button is pressed for the last time and leaves the page
  const focusAfter: React.RefObject<FocusTarget | null> =
    useRef<FocusTarget | null>(null);

  /**
   * how many rows a group lists now.
   * @param group the group
   * @returns the rows listed: a page at a time when it is picked, a few more per press in its column otherwise
   */
  function listedFor(group: GroupKey): number {
    return filter === group
      ? PICKED_STEP * expansion.pages
      : DEFAULT_LISTED + WIDE_STEP * expansion.columnPresses[group];
  }

  /**
   * lists the next rows of a group, and remembers where focus should go if the button leaves.
   * @param group the group whose button was pressed
   * @param listedBefore how many rows were listed before this press
   */
  function showMore(group: GroupKey, listedBefore: number): void {
    focusAfter.current = { group, index: listedBefore };
    if (filter === group) {
      setExpansion({
        ...expansion,
        pages: expansion.pages + 1,
        lastGroup: group,
      });
      return;
    }
    const columnPresses: Record<GroupKey, number> = {
      ...expansion.columnPresses,
    };
    columnPresses[group] += 1;
    setExpansion({ ...expansion, columnPresses, lastGroup: group });
  }

  // runs after every render, but only does anything straight after Show more was pressed
  useEffect(() => {
    const target: FocusTarget | null = focusAfter.current;
    focusAfter.current = null;
    if (target === null) {
      return;
    }
    const section: Element | null | undefined = viewRoot.current
      ?.querySelector(`#results-${target.group}`)
      ?.closest("section");
    // while the button is still there, focus stays on it. once it has gone, the first new row takes focus,
    // so focus is not lost to the page.
    if (section?.querySelector("[data-show-more]") === null) {
      section.querySelectorAll("li")[target.index]?.querySelector("a")?.focus();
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

  const groupInfo: Record<
    GroupKey,
    { label: string; found: number; loaded: number; isLowerBound: boolean }
  > = {
    words: {
      label: "words",
      found: results.wordTotal,
      loaded: results.words.length,
      isLowerBound: results.totalsAreLowerBounds,
    },
    roots: {
      label: "roots",
      found: results.rootTotal,
      loaded: results.roots.length,
      isLowerBound: false,
    },
    patterns: {
      label: "patterns",
      found: results.patternTotal,
      loaded: results.patterns.length,
      isLowerBound: false,
    },
  };

  /**
   * the footer of a group: always for the picked group, and on wide screens for each column of the all view.
   * @param group the group
   * @returns the footer
   */
  function footerFor(group: GroupKey): ReactNode {
    const info = groupInfo[group];
    return (
      <ListFooter
        label={info.label}
        listed={Math.min(listedFor(group), info.loaded)}
        loaded={info.loaded}
        total={info.found}
        totalIsLowerBound={info.isLowerBound}
        step={filter === group ? PICKED_STEP : WIDE_STEP}
        wideOnly={!isFiltered}
        onShowMore={(listedBefore: number) => showMore(group, listedBefore)}
      />
    );
  }

  // what the page announces. a separate line, so the count line stays about the whole search.
  const announced: GroupKey | undefined = isFiltered
    ? (filter as GroupKey) // the chips other than all are the group names
    : expansion.lastGroup;
  let liveText: string = "Showing all results";
  if (announced !== undefined) {
    const info = groupInfo[announced];
    const listedNow: number = Math.min(listedFor(announced), info.loaded);
    liveText =
      info.found > listedNow
        ? `Showing ${listedNow} of ${info.found}${info.isLowerBound ? "+" : ""} ${info.label}`
        : `Showing ${info.found} ${info.found === 1 ? info.label.replace(/s$/, "") : info.label}`;
  }

  const wordsGroup: React.JSX.Element = (
    <Group
      heading="Words"
      count={results.wordTotal}
      emptyText="No words"
      picked={isFiltered}
      footer={footerFor("words")}
    >
      {results.words.slice(0, listedFor("words")).map((word) => {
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
      footer={footerFor("roots")}
    >
      {results.roots.slice(0, listedFor("roots")).map((rootResult) => {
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
      footer={footerFor("patterns")}
    >
      {results.patterns.slice(0, listedFor("patterns")).map((patternResult) => {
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
    <div ref={viewRoot} className="flex flex-col gap-6 px-4 pt-6 pb-4 md:px-12">
      <h1 className="sr-only">Search results</h1>
      {/* announced to screen readers but not shown, so the results keep the screen */}
      <p role="status" className="sr-only">
        {countText} <QueryText query={results.query} />
      </p>
      {/* what the chips and Show more are showing now. a separate line, so the count line above stays about the whole search */}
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
        <div className="flex flex-col gap-6 md:grid md:grid-cols-2 md:items-start md:gap-6">
          {wordsGroup}
          {/* roots and patterns are few, so they share the right column, one under the other */}
          <div className="flex flex-col gap-6">
            {rootsGroup}
            {patternsGroup}
          </div>
        </div>
      ) : (
        <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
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
