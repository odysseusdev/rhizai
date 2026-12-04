import { type ReactNode, useRef } from "react";
import { useNavigate } from "react-router";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { patternPath, rootPath, wordPath } from "@/routes/entry-paths";
import { useDirectedNavigate } from "@/state/use-directed-navigate";
import { useIsWide } from "@/state/use-is-wide";
import { useViewSwipe } from "@/state/use-view-swipe";
import {
  adjacentView,
  type EntryView,
  navigationDirection,
} from "../../lib/navigation-direction";
import type { DictionaryData } from "../../lib/schema";
import type { ResolvedEntry } from "../../lib/search/resolve-entry";
import { TabSegment } from "./tab-segment";

type ViewStripProps = {
  data: DictionaryData;
  /** which view is showing */
  current: ResolvedEntry["view"];
  /** which segments apply */
  strip: ResolvedEntry["strip"];
  searchText: string;
  /** the view for the current segment */
  children: ReactNode;
};

/**
 * the strip at the top of an entry on narrow screens: word, root and pattern, each with its english label over its arabic.
 * only the segments that apply are shown. the selected one is announced to screen readers, and choosing one opens that view.
 * @param props the strip props
 * @param props.data the dictionary
 * @param props.current the view showing
 * @param props.strip the segments that apply
 * @param props.searchText what was searched
 * @param props.children the current view
 * @returns the strip and the view under it
 */
export function ViewStrip({
  data,
  current,
  strip,
  searchText,
  children,
}: ViewStripProps): React.JSX.Element {
  const navigate = useNavigate();
  const directedNavigate = useDirectedNavigate();
  const lemma =
    strip.lemmaId === undefined ? undefined : data.lemmas[strip.lemmaId];
  const root =
    strip.rootId === undefined ? undefined : data.roots[strip.rootId];
  const pattern =
    strip.patternId === undefined ? undefined : data.patterns[strip.patternId];

  /**
   * opens a view.
   * @param target the view to open
   */
  function openView(target: EntryView): void {
    directedNavigate(navigationDirection(current, target), () => {
      if (target === "word" && strip.lemmaId !== undefined) {
        navigate(wordPath(strip.lemmaId, searchText));
      } else if (target === "root" && strip.rootId !== undefined) {
        navigate(rootPath(strip.rootId, searchText, strip.lemmaId));
      } else if (target === "pattern" && strip.patternId !== undefined) {
        navigate(patternPath(strip.patternId, searchText, strip.lemmaId));
      }
    });
  }

  /**
   * opens the view for a segment.
   * @param value the segment chosen
   */
  function open(value: unknown): void {
    if (value === "word" || value === "root" || value === "pattern") {
      openView(value);
    }
  }

  // a sideways swipe goes to the next or previous view that applies, if there is one
  const swipeArea = useRef<HTMLDivElement>(null);
  const available: EntryView[] = [
    ...(lemma === undefined ? [] : (["word"] as const)),
    ...(root === undefined ? [] : (["root"] as const)),
    ...(pattern === undefined ? [] : (["pattern"] as const)),
  ];
  const isWide: boolean = useIsWide();
  useViewSwipe({
    area: swipeArea,
    // wide screens have their tabs beside the word, so a swipe does nothing there
    enabled: !isWide,
    onSwipe: (direction) => {
      const target: EntryView | undefined = adjacentView(
        current,
        direction,
        available,
      );
      if (target !== undefined) {
        openView(target);
      }
    },
  });

  // one segment would only repeat the view under it, so the strip is left out
  const segmentCount: number = [lemma, root, pattern].filter(
    (segment) => segment !== undefined,
  ).length;
  if (segmentCount < 2) {
    return <div ref={swipeArea}>{children}</div>;
  }

  return (
    // pan-y leaves vertical scrolling to the browser and hands sideways movement to the swipe
    <div ref={swipeArea} className="touch-pan-y">
      <Tabs value={current} onValueChange={open} className="gap-0">
        {/* sticky with a solid background so content passes under it. named so it stays put while the view under it slides. */}
        <div className="sticky top-0 z-10 bg-background px-4 pt-3 pb-2 [view-transition-name:view-strip]">
          <TabsList
            aria-label="Views of this entry"
            className="w-full group-data-horizontal/tabs:h-auto"
          >
            {lemma !== undefined && (
              <TabsTrigger
                value="word"
                className="h-auto min-h-16 flex-col py-2 text-muted-foreground data-active:text-foreground"
              >
                <TabSegment label="Word" arabic={lemma.headword} />
              </TabsTrigger>
            )}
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
        <TabsContent value={current}>{children}</TabsContent>
      </Tabs>
    </div>
  );
}
