import { useLayoutEffect, useRef } from "react";
import { useNavigate } from "react-router";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { wordPath } from "@/routes/entry-paths";
import { useDirectedNavigate } from "@/state/use-directed-navigate";
import { useEntryFocus } from "@/state/use-entry-focus";
import { navigationDirection } from "../../lib/navigation-direction";
import type { DictionaryData } from "../../lib/schema";
import type { ResolvedEntry } from "../../lib/search/resolve-entry";
import { PatternView } from "./pattern-view";
import { RootView } from "./root-view";
import { SlideTransition } from "./slide-transition";
import { TabSegment } from "./tab-segment";

type WideTabsProps = {
  data: DictionaryData;
  /** the word on the left */
  lemmaId: number;
  tabs: ResolvedEntry["tabs"];
  searchText: string;
};

/**
 * the right-hand pane on wide screens: root and pattern tabs for the word on the left, only those that apply.
 * choosing a word in a list loads it on the left and keeps the same tab open. choosing a tab keeps the word.
 * @param props the tabs props
 * @param props.data the dictionary
 * @param props.lemmaId the word on the left
 * @param props.tabs which tabs apply and which is open
 * @param props.searchText what was searched
 * @returns the tabs, or null when neither tab applies
 */
export function WideTabs({
  data,
  lemmaId,
  tabs,
  searchText,
}: WideTabsProps): React.JSX.Element | null {
  const navigate = useNavigate();
  const directedNavigate = useDirectedNavigate();
  // choosing a tab moves focus to the heading of the pane that changed. opening a word does not, since the word's own heading takes it.
  const panel = useRef<HTMLDivElement>(null);
  const rightHeading = useRef<HTMLElement | null>(null);
  useLayoutEffect(() => {
    rightHeading.current = panel.current?.querySelector("h2") ?? null;
  });
  useEntryFocus({
    heading: rightHeading,
    entryKey: tabs.active ?? "none",
    skipFirstRun: true,
  });
  const root = tabs.rootId === undefined ? undefined : data.roots[tabs.rootId];
  const pattern =
    tabs.patternId === undefined ? undefined : data.patterns[tabs.patternId];
  if (
    tabs.active === undefined ||
    (root === undefined && pattern === undefined)
  ) {
    return null;
  }

  // a lone tab would only repeat the heading of the view under it, so it is left out
  if (root === undefined || pattern === undefined) {
    return tabs.rootId !== undefined && root !== undefined ? (
      <RootView
        embedded
        keepTab
        data={data}
        rootId={tabs.rootId}
        searchText={searchText}
        currentLemmaId={lemmaId}
      />
    ) : tabs.patternId !== undefined ? (
      <PatternView
        embedded
        keepTab
        data={data}
        patternId={tabs.patternId}
        searchText={searchText}
        currentLemmaId={lemmaId}
      />
    ) : null;
  }

  return (
    <Tabs
      value={tabs.active}
      onValueChange={(value: unknown) => {
        if (value === "root" || value === "pattern") {
          directedNavigate(navigationDirection(tabs.active, value), () =>
            navigate(wordPath(lemmaId, searchText, value)),
          );
        }
      }}
      className="gap-0"
    >
      {/* sticky at the top of the pane, with a solid background so content passes under it */}
      <div className="sticky top-0 z-10 bg-background px-4 pt-3 pb-2">
        <TabsList
          aria-label="Root and pattern"
          className="w-full group-data-horizontal/tabs:h-auto"
        >
          {root !== undefined && (
            <TabsTrigger
              value="root"
              className="h-auto min-h-16 flex-col py-2 text-muted-foreground data-active:text-foreground"
            >
              <TabSegment label="Root" arabic={root.letters} />
            </TabsTrigger>
          )}
          {pattern !== undefined && (
            <TabsTrigger
              value="pattern"
              className="h-auto min-h-16 flex-col py-2 text-muted-foreground data-active:text-foreground"
            >
              <TabSegment label="Pattern" arabic={pattern.template} />
            </TabsTrigger>
          )}
        </TabsList>
      </div>
      <SlideTransition key={tabs.active}>
        <TabsContent ref={panel} value={tabs.active}>
          {tabs.active === "root" && tabs.rootId !== undefined && (
            <RootView
              embedded
              keepTab
              data={data}
              rootId={tabs.rootId}
              searchText={searchText}
              currentLemmaId={lemmaId}
            />
          )}
          {tabs.active === "pattern" && tabs.patternId !== undefined && (
            <PatternView
              embedded
              keepTab
              data={data}
              patternId={tabs.patternId}
              searchText={searchText}
              currentLemmaId={lemmaId}
            />
          )}
        </TabsContent>
      </SlideTransition>
    </Tabs>
  );
}
