import type { ReactNode } from "react";
import { useNavigate } from "react-router";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { patternPath, rootPath, wordPath } from "@/routes/entry-paths";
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
  const lemma =
    strip.lemmaId === undefined ? undefined : data.lemmas[strip.lemmaId];
  const root =
    strip.rootId === undefined ? undefined : data.roots[strip.rootId];
  const pattern =
    strip.patternId === undefined ? undefined : data.patterns[strip.patternId];

  /**
   * opens the view for a segment.
   * @param value the segment chosen
   */
  function open(value: unknown): void {
    if (value === "word" && strip.lemmaId !== undefined) {
      navigate(wordPath(strip.lemmaId, searchText));
    } else if (value === "root" && strip.rootId !== undefined) {
      navigate(rootPath(strip.rootId, searchText, strip.lemmaId));
    } else if (value === "pattern" && strip.patternId !== undefined) {
      navigate(patternPath(strip.patternId, searchText, strip.lemmaId));
    }
  }

  return (
    <Tabs value={current} onValueChange={open} className="gap-0">
      <TabsList
        aria-label="Views of this entry"
        className="mx-4 mt-1 h-auto w-auto self-stretch"
      >
        {lemma !== undefined && (
          <TabsTrigger value="word" className="min-h-16 flex-col py-2">
            <TabSegment label="Word" arabic={lemma.headword} />
          </TabsTrigger>
        )}
        {root !== undefined && (
          <TabsTrigger value="root" className="min-h-16 flex-col py-2">
            <TabSegment label="Root" arabic={root.letters} />
          </TabsTrigger>
        )}
        {pattern !== undefined && (
          <TabsTrigger value="pattern" className="min-h-16 flex-col py-2">
            <TabSegment label="Pattern" arabic={pattern.template} />
          </TabsTrigger>
        )}
      </TabsList>
      <TabsContent value={current}>{children}</TabsContent>
    </Tabs>
  );
}
