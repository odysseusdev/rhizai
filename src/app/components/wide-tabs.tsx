import { type RefObject, useRef } from "react";
import { useNavigate } from "react-router";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { wordPath } from "@/routes/paths";
import { useDirectedNavigate } from "@/state/use-directed-navigate";
import { useEntryFocus } from "@/state/use-entry-focus";
import { useViewSwipe } from "@/state/use-view-swipe";
import {
  adjacentView,
  type EntryView,
  navigationDirection,
  type WideTab,
} from "../../lib/navigation-direction";
import type { DictionaryData } from "../../lib/schema";
import type { ResolvedEntry } from "../../lib/search/resolve-entry";
import { EntryTabList } from "./entry-tab-list";
import { PatternView } from "./pattern-view";
import { RootView } from "./root-view";
import { SlideTransition } from "./slide-transition";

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
 * with both tabs, a sideways swipe on the pane (touch and pen only) moves between them like choosing the tab does.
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
  const rightHeading = useRef<HTMLHeadingElement>(null);
  useEntryFocus({
    heading: rightHeading,
    entryKey: tabs.active ?? "none",
    skipFirstRun: true,
  });
  const root = tabs.rootId === undefined ? undefined : data.roots[tabs.rootId];
  const pattern =
    tabs.patternId === undefined ? undefined : data.patterns[tabs.patternId];

  /**
   * opens a tab, sliding the way it lies in the tab order. the word on the left stays.
   * @param value the tab to open
   */
  function openTab(value: WideTab): void {
    directedNavigate(navigationDirection(tabs.active, value), () =>
      navigate(wordPath(lemmaId, searchText, value)),
    );
  }

  // a swipe moves to the other tab, when there are two. a lone tab has nothing to swipe to, so the swipe is off.
  const swipeArea = useRef<HTMLDivElement>(null);
  useViewSwipe({
    area: swipeArea,
    enabled: root !== undefined && pattern !== undefined,
    onSwipe: (direction) => {
      const active: EntryView | undefined = tabs.active;
      if (active === undefined) {
        return;
      }
      const target: EntryView | undefined = adjacentView(active, direction, [
        "root",
        "pattern",
      ]);
      if (target === "root" || target === "pattern") {
        openTab(target);
      }
    },
  });
  if (
    tabs.active === undefined ||
    (root === undefined && pattern === undefined)
  ) {
    return null;
  }

  /**
   * the view behind a tab.
   * @param view which tab
   * @param headingRef given the view's heading, when choosing a tab should move focus to it
   * @returns the root or pattern view, or null when the word has no such tab
   */
  function paneFor(
    view: WideTab,
    headingRef?: RefObject<HTMLHeadingElement | null>,
  ): React.JSX.Element | null {
    if (view === "root" && tabs.rootId !== undefined) {
      return (
        <RootView
          embedded
          keepTab
          data={data}
          rootId={tabs.rootId}
          searchText={searchText}
          currentLemmaId={lemmaId}
          headingRef={headingRef}
        />
      );
    }
    if (view === "pattern" && tabs.patternId !== undefined) {
      return (
        <PatternView
          embedded
          keepTab
          data={data}
          patternId={tabs.patternId}
          searchText={searchText}
          currentLemmaId={lemmaId}
          headingRef={headingRef}
        />
      );
    }
    return null;
  }

  // a lone tab would only repeat the heading of the view under it, so it is left out
  if (root === undefined || pattern === undefined) {
    return paneFor(root === undefined ? "pattern" : "root");
  }

  return (
    // pan-y leaves vertical scrolling to the browser and hands sideways movement to the swipe
    <div ref={swipeArea} className="touch-pan-y">
      <Tabs
        value={tabs.active}
        onValueChange={(value: unknown) => {
          if (value === "root" || value === "pattern") {
            openTab(value);
          }
        }}
        className="gap-0"
      >
        <EntryTabList
          label="Root and pattern"
          tabs={[
            { view: "root", label: "Root", arabic: root.letters },
            { view: "pattern", label: "Pattern", arabic: pattern.template },
          ]}
        />
        <SlideTransition key={tabs.active}>
          <TabsContent value={tabs.active}>
            {paneFor(tabs.active, rightHeading)}
          </TabsContent>
        </SlideTransition>
      </Tabs>
    </div>
  );
}
