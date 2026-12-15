import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  RESULT_FILTERS,
  type ResultFilter,
} from "../../lib/search/result-filter";

/** the text on each chip */
const CHIP_LABELS: Readonly<Record<ResultFilter, string>> = {
  all: "All",
  words: "Words",
  roots: "Roots",
  patterns: "Patterns",
};

type ResultFilterChipsProps = {
  /** the picked chip */
  filter: ResultFilter;
  /** called with the chip the user picked */
  onChange: (next: ResultFilter) => void;
  /** how many results each group found, which the chips show. all has no count. */
  counts: Readonly<Record<Exclude<ResultFilter, "all">, number>>;
  /** whether the words count is a lower bound, shown with a plus */
  wordsAreLowerBound: boolean;
};

/**
 * a row of chips above the results that picks which group to show: all of them, or one group in full.
 * a chip for a group with nothing in it is disabled, unless it is the picked one. the row scrolls on its own
 * when it does not fit, so the page never scrolls sideways.
 * @param props the chips props
 * @param props.filter the picked chip
 * @param props.onChange called when another chip is picked
 * @param props.counts how many results each group found
 * @param props.wordsAreLowerBound whether the words count is at least that many
 * @returns the chips element
 */
export function ResultFilterChips({
  filter,
  onChange,
  counts,
  wordsAreLowerBound,
}: ResultFilterChipsProps): React.JSX.Element {
  return (
    <ToggleGroup
      aria-label="Filter results"
      value={[filter]}
      onValueChange={(next: string[]) => {
        // pressing the picked chip again would empty the group. keep the current choice instead.
        const picked: ResultFilter | undefined = RESULT_FILTERS.find(
          (candidate) => candidate === next[0],
        );
        if (picked !== undefined) {
          onChange(picked);
        }
      }}
      spacing={2}
      className="w-full overflow-x-auto pb-1"
    >
      {RESULT_FILTERS.map((value) => {
        const count: number | undefined =
          value === "all" ? undefined : counts[value];
        return (
          <ToggleGroupItem
            key={value}
            value={value}
            disabled={count === 0 && value !== filter}
            // the picked chip has a border and heavier text as well as a fill, so it is not colour alone
            className="h-11 rounded-full border border-border px-4 hover:bg-accent aria-pressed:border-primary aria-pressed:bg-accent aria-pressed:font-semibold"
          >
            {CHIP_LABELS[value]}
            {count !== undefined && " "}
            {count !== undefined && (
              <span className="ms-1 font-normal text-muted-foreground">
                {count}
                {value === "words" && wordsAreLowerBound ? "+" : ""}
              </span>
            )}
          </ToggleGroupItem>
        );
      })}
    </ToggleGroup>
  );
}
