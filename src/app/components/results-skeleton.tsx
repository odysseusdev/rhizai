import { Skeleton } from "@/components/ui/skeleton";

/** a placeholder group: a heading and rows. which is about what a short search finds */
type SkeletonGroup = { heading: string; rows: number };

/** the groups in the left column on wide screens */
const LEFT_COLUMN: readonly SkeletonGroup[] = [{ heading: "Words", rows: 4 }];

/** the groups in the right column on wide screens, one under the other */
const RIGHT_COLUMN: readonly SkeletonGroup[] = [
  { heading: "Roots", rows: 2 },
  { heading: "Patterns", rows: 2 },
];

/**
 * one placeholder group: a heading bar and rows at the height of real result rows.
 * @param props the group props
 * @param props.group the group to draw
 * @returns the placeholder group
 */
function SkeletonGroupView({
  group,
}: {
  group: SkeletonGroup;
}): React.JSX.Element {
  return (
    <div className="flex flex-col gap-2">
      <Skeleton className="h-4 w-16" />
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        {Array.from({ length: group.rows }, (_, index) => (
          <div
            // the rows are identical placeholders and never reorder
            // biome-ignore lint/suspicious/noArrayIndexKey: static placeholders
            key={index}
            className="flex min-h-16 items-center justify-between gap-4 border-border border-b px-4 py-2 last:border-b-0"
          >
            <div className="flex flex-col gap-2">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-3 w-20" />
            </div>
            <Skeleton className="h-6 w-14" />
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * what the results area shows while the dictionary files load: grouped rows at the height of real result rows, in the
 * same layout, so the page does not jump when the results arrive. screen readers get the loading message, and the
 * placeholder shapes are hidden from them.
 * @returns the loading element
 */
export function ResultsSkeleton(): React.JSX.Element {
  return (
    <div role="status" className="flex flex-col gap-6 px-4 pt-6 pb-4 md:px-12">
      <p className="sr-only">Loading the dictionary…</p>
      <div
        aria-hidden="true"
        className="flex flex-col gap-6 md:grid md:grid-cols-2 md:items-start md:gap-6"
      >
        {LEFT_COLUMN.map((group) => (
          <SkeletonGroupView key={group.heading} group={group} />
        ))}
        <div className="flex flex-col gap-6">
          {RIGHT_COLUMN.map((group) => (
            <SkeletonGroupView key={group.heading} group={group} />
          ))}
        </div>
      </div>
    </div>
  );
}
