import { cn } from "cn";
import type { ReactNode } from "react";
import type { DictionaryData } from "../../lib/schema";
import type { SearchResults } from "../../lib/search/search-dictionary";
import { Arabic, type ArabicSize } from "./arabic";
import { EmptyState } from "./empty-state";
import { PatternResultRow, RootResultRow, WordResultRow } from "./result-row";

type ResultsViewProps = {
  results: SearchResults;
  data: DictionaryData;
};

/** matches arabic letters, so the query is shown in the arabic face when it is arabic */
const ARABIC_LETTER: RegExp = /[؀-ۿ]/;

/**
 * a search as shown to the reader: arabic in the arabic face (so it follows the reading mode), anything else as it was typed.
 * @param props the props
 * @param props.query the query
 * @param props.size the arabic size, inline by default for the count line
 * @returns the query element
 */
export function QueryText({
  query,
  size = "inline",
}: {
  query: string;
  size?: ArabicSize;
}): React.JSX.Element {
  return ARABIC_LETTER.test(query) ? (
    <Arabic size={size}>{query}</Arabic>
  ) : (
    <bdi>{query}</bdi>
  );
}

type GroupProps = {
  heading: string;
  /** a small note after the heading, such as "in these results" */
  note?: string;
  count: number;
  children: ReactNode;
  /** what a wide column says when it has nothing in it */
  emptyText: string;
};

/**
 * one group of results. on narrow screens a group with nothing in it is left out. on wide screens its column stays
 * in place with a muted dashed box, so the three columns do not jump around while typing.
 * @param props the group props
 * @param props.heading the group's heading
 * @param props.note a note after the heading
 * @param props.count how many results the group has
 * @param props.children the rows
 * @param props.emptyText what the empty column says
 * @returns the group section
 */
function Group({
  heading,
  note,
  count,
  children,
  emptyText,
}: GroupProps): React.JSX.Element {
  const headingId: string = `results-${heading.toLowerCase()}`;
  return (
    <section
      aria-labelledby={headingId}
      className={cn("flex flex-col gap-2", count === 0 && "hidden md:flex")}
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
    </section>
  );
}

/**
 * the results for a search: a count line, then words, roots and patterns. one column on narrow screens, three on wide.
 * with nothing found it says so and suggests what to try.
 * @param props the view props
 * @param props.results what the search found
 * @param props.data the dictionary the ids point into
 * @returns the results element
 */
export function ResultsView({
  results,
  data,
}: ResultsViewProps): React.JSX.Element {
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

  return (
    <div className="flex flex-col gap-6 px-4 pt-6 pb-4 md:px-12">
      <h1 className="sr-only">Search results</h1>
      {/* announced to screen readers but not shown, so the results keep the screen */}
      <p role="status" className="sr-only">
        {countText} <QueryText query={results.query} />
      </p>
      <div className="flex flex-col gap-6 md:grid md:grid-cols-3 md:items-start md:gap-6">
        <Group heading="Words" count={results.wordTotal} emptyText="No words">
          {results.words.map((word) => {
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
                formLabel={
                  labelId === undefined ? undefined : data.labels[labelId]
                }
              />
            );
          })}
        </Group>
        <Group heading="Roots" count={results.rootTotal} emptyText="No roots">
          {results.roots.map((rootResult) => {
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
        <Group
          heading="Patterns"
          note={
            results.patternsFrom === "words" ? "in these results" : undefined
          }
          count={results.patternTotal}
          emptyText="No patterns"
        >
          {results.patterns.map((patternResult) => {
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
      </div>
    </div>
  );
}
