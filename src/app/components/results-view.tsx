import type { ReactNode } from "react";
import { useResultsExpansion } from "@/state/use-results-expansion";
import type { DictionaryData } from "../../lib/schema";
import type { ResultFilter, ResultGroup } from "../../lib/search/result-filter";
import type { SearchResults } from "../../lib/search/search-dictionary";
import { EmptyState } from "./empty-state";
import { QueryText } from "./query-text";
import { ResultFilterChips } from "./result-filter-chips";
import { PatternResultRow, RootResultRow, WordResultRow } from "./result-row";
import { ListFooter, ResultsGroup } from "./results-group";

type ResultsViewProps = {
  results: SearchResults;
  data: DictionaryData;
  /** the group picked with a chip, or `all` */
  filter: ResultFilter;
  /** called with the chip the user picked */
  onFilterChange: (next: ResultFilter) => void;
};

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
  const { viewRoot, listedFor, stepFor, showMore, lastGroup } =
    useResultsExpansion(filter);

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
    ResultGroup,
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
  function footerFor(group: ResultGroup): ReactNode {
    const info = groupInfo[group];
    return (
      <ListFooter
        label={info.label}
        listed={Math.min(listedFor(group), info.loaded)}
        loaded={info.loaded}
        total={info.found}
        totalIsLowerBound={info.isLowerBound}
        step={stepFor(group)}
        wideOnly={!isFiltered}
        onShowMore={(listedBefore: number) => showMore(group, listedBefore)}
      />
    );
  }

  // what the page announces. a separate line, so the count line stays about the whole search.
  const announced: ResultGroup | undefined =
    filter === "all" ? lastGroup : filter;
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
    <ResultsGroup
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
    </ResultsGroup>
  );
  const rootsGroup: React.JSX.Element = (
    <ResultsGroup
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
    </ResultsGroup>
  );
  const patternsGroup: React.JSX.Element = (
    <ResultsGroup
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
    </ResultsGroup>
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
