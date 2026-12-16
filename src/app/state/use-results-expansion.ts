import { type RefObject, useEffect, useRef, useState } from "react";
import type { ResultFilter, ResultGroup } from "../../lib/search/result-filter";

/** how many rows each group lists in the all view to start with */
export const DEFAULT_LISTED: number = 5;

/** how many rows a picked group lists to start with, and how many more each press of its Show more adds */
export const PICKED_STEP: number = 25;

/** how many more rows each press of Show more adds to a column of the all view on a wide screen */
export const WIDE_STEP: number = 10;

/** how far the groups have been expanded */
type Expansion = {
  /** the chip the expansion was made under. picking another chip starts again. */
  filter: ResultFilter;
  /** pages of the picked group, which lists a page at a time */
  pages: number;
  /** presses of Show more in each column of the all view on a wide screen */
  columnPresses: Record<ResultGroup, number>;
  /** the group whose Show more was pressed last, so screen readers hear its new count */
  lastGroup?: ResultGroup;
};

/** a row that should take focus once Show more has gone, because its button was pressed for the last time */
type FocusTarget = {
  group: ResultGroup;
  /** how many rows were listed before the press, which is the place of the first new row */
  index: number;
};

/** what the results view needs to list and expand its groups */
type ResultsExpansion = {
  /** goes on the element around the groups, so focus can find the first new row */
  viewRoot: RefObject<HTMLDivElement | null>;
  /** how many rows a group lists now */
  listedFor: (group: ResultGroup) => number;
  /** the step one press of a group's Show more adds */
  stepFor: (group: ResultGroup) => number;
  /** lists the next rows of a group, given how many were listed before the press */
  showMore: (group: ResultGroup, listedBefore: number) => void;
  /** the group whose Show more was pressed last */
  lastGroup: ResultGroup | undefined;
};

/**
 * how far each group of results is expanded. a picked group lists a page at a time, and each column of the all view
 * lists a few more per press. it starts again when the chip changes, and a new search starts it again by remounting the
 * view (the results screen keys it on the query). it is not kept in the address. when a Show more button is pressed for the last time and leaves the page, focus
 * moves to the first new row so it is not lost.
 * @param filter the group picked with a chip, or `all`
 * @returns the listed counts and the function that expands a group
 */
export function useResultsExpansion(filter: ResultFilter): ResultsExpansion {
  const [stored, setExpansion] = useState<Expansion>({
    filter,
    pages: 1,
    columnPresses: { words: 0, roots: 0, patterns: 0 },
  });
  const expansion: Expansion =
    stored.filter === filter
      ? stored
      : {
          filter,
          pages: 1,
          columnPresses: { words: 0, roots: 0, patterns: 0 },
        };
  const viewRoot = useRef<HTMLDivElement>(null);
  // where focus goes when a Show more button is pressed for the last time and leaves the page
  const focusAfter = useRef<FocusTarget | null>(null);

  /**
   * how many rows a group lists now.
   * @param group the group
   * @returns the rows listed: a page at a time when it is picked, a few more per press in its column otherwise
   */
  function listedFor(group: ResultGroup): number {
    return filter === group
      ? PICKED_STEP * expansion.pages
      : DEFAULT_LISTED + WIDE_STEP * expansion.columnPresses[group];
  }

  /**
   * how many rows one press of a group's Show more adds.
   * @param group the group
   * @returns a page for the picked group, a few for a column
   */
  function stepFor(group: ResultGroup): number {
    return filter === group ? PICKED_STEP : WIDE_STEP;
  }

  /**
   * lists the next rows of a group, and remembers where focus should go if the button leaves.
   * @param group the group whose button was pressed
   * @param listedBefore how many rows were listed before this press
   */
  function showMore(group: ResultGroup, listedBefore: number): void {
    focusAfter.current = { group, index: listedBefore };
    if (filter === group) {
      setExpansion({
        ...expansion,
        pages: expansion.pages + 1,
        lastGroup: group,
      });
      return;
    }
    setExpansion({
      ...expansion,
      columnPresses: {
        ...expansion.columnPresses,
        [group]: expansion.columnPresses[group] + 1,
      },
      lastGroup: group,
    });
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

  return {
    viewRoot,
    listedFor,
    stepFor,
    showMore,
    lastGroup: expansion.lastGroup,
  };
}
