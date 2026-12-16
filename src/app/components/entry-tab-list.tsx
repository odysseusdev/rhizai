import { cn } from "cn";
import { TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { EntryView } from "../../lib/navigation-direction";
import { Arabic } from "./arabic";

/** one tab: which view it opens, its english label, and the arabic shown under the label */
export type EntryTab = { view: EntryView; label: string; arabic: string };

type EntryTabListProps = {
  /** names the list for screen readers */
  label: string;
  /** the tabs in order */
  tabs: readonly EntryTab[];
  /** extra classes for the sticky bar */
  className?: string;
};

/**
 * the sticky row of tabs at the top of an entry: the narrow screen's word, root and pattern strip, and the wide screen's
 * root and pattern tabs. each tab shows its english label over its arabic, so you can see what is behind it without
 * opening it. it goes inside `Tabs`.
 * @param props the list props
 * @param props.label the list's accessible name
 * @param props.tabs the tabs
 * @param props.className extra classes for the bar
 * @returns the tab bar
 */
export function EntryTabList({
  label,
  tabs,
  className,
}: EntryTabListProps): React.JSX.Element {
  return (
    // sticky with a solid background so content passes under it
    <div
      className={cn(
        "sticky top-0 z-10 bg-background px-4 pt-3 pb-2",
        className,
      )}
    >
      <TabsList
        aria-label={label}
        className="w-full group-data-horizontal/tabs:h-auto"
      >
        {tabs.map((tab) => (
          <TabsTrigger
            key={tab.view}
            value={tab.view}
            className="h-auto min-h-16 flex-col py-2 text-muted-foreground data-active:text-foreground"
          >
            <span className="flex flex-col items-center leading-tight">
              <span className="text-xs">{tab.label}</span>
              <Arabic size="ui">{tab.arabic}</Arabic>
            </span>
          </TabsTrigger>
        ))}
      </TabsList>
    </div>
  );
}
