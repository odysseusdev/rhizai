import { cn } from "cn";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { EYEBROW_CLASS } from "./eyebrow";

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
export function ListFooter({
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
export function ResultsGroup({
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
        className={cn("flex items-baseline justify-between", EYEBROW_CLASS)}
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
