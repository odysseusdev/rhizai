import { Skeleton } from "@/components/ui/skeleton";

/** how many placeholder rows each group shows, which is about what a short search finds */
const GROUPS: readonly { heading: string; rows: number }[] = [
  { heading: "Words", rows: 4 },
  { heading: "Roots", rows: 2 },
  { heading: "Patterns", rows: 2 },
];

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
        className="flex flex-col gap-6 md:grid md:grid-cols-3 md:items-start md:gap-6"
      >
        {GROUPS.map((group) => (
          <div key={group.heading} className="flex flex-col gap-2">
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
        ))}
      </div>
    </div>
  );
}
