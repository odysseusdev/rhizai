import type { ReactNode } from "react";
import { useRequiredDictionary } from "@/data/dictionary-provider";
import { useIsWide } from "@/state/use-is-wide";
import type { DictionaryData } from "../../lib/schema";
import {
  type EntryTarget,
  type ResolvedEntry,
  resolveEntry,
} from "../../lib/search/resolve-entry";
import { Frame } from "./frame";
import { LoadState } from "./load-state";
import { NotFound } from "./not-found";
import { PatternView } from "./pattern-view";
import { RecordSearch } from "./record-search";
import { RootView } from "./root-view";
import { SlideTransition } from "./slide-transition";
import { ViewStrip } from "./view-strip";
import { WideTabs } from "./wide-tabs";
import { WordView } from "./word-view";

type EntryScreenProps = {
  /** which entry the address names. undefined when the address has no usable id. */
  target: EntryTarget | undefined;
  /** what the user searched, from the address */
  searchText: string;
};

/**
 * the view for the entry the address names.
 * @param data the dictionary
 * @param target the entry
 * @param searchText what was searched
 * @returns the word, root or pattern view
 */
function viewFor(
  data: DictionaryData,
  target: EntryTarget,
  entry: ResolvedEntry,
  searchText: string,
): ReactNode {
  if (target.kind === "word") {
    return (
      <WordView data={data} lemmaId={target.lemmaId} searchText={searchText} />
    );
  }
  if (target.kind === "root") {
    return (
      <RootView
        data={data}
        rootId={target.rootId}
        searchText={searchText}
        currentLemmaId={entry.strip.lemmaId}
      />
    );
  }
  return (
    <PatternView
      data={data}
      patternId={target.patternId}
      searchText={searchText}
      currentLemmaId={entry.strip.lemmaId}
    />
  );
}

/**
 * a word, root or pattern in the frame, laid out for the screen width. narrow: the view strip over the one view the address names.
 * wide: the word on the left (a root or pattern with no word picked opens on its base word or first example) and root and pattern tabs on the right.
 * it also shows the loading and error states, and the not-found message.
 * @param props the screen props
 * @param props.target the entry the address names
 * @param props.searchText what was searched
 * @returns the screen
 */
export function EntryScreen({
  target,
  searchText,
}: EntryScreenProps): React.JSX.Element {
  const dictionary = useRequiredDictionary();
  const isWide: boolean = useIsWide();

  if (target === undefined) {
    return (
      <Frame>
        <NotFound kind="entry" />
      </Frame>
    );
  }
  if (dictionary.status !== "ready") {
    return (
      <Frame>
        <LoadState status={dictionary.status} onRetry={dictionary.retry} />
      </Frame>
    );
  }
  const { data } = dictionary;
  const entry: ResolvedEntry | undefined = resolveEntry(data, target);
  if (entry === undefined) {
    return (
      <Frame>
        <NotFound kind="entry" />
      </Frame>
    );
  }

  if (isWide && entry.leftLemmaId !== undefined) {
    return (
      <>
        <RecordSearch searchText={searchText} />
        <Frame
          // with neither a root nor a pattern the frame shows its own empty state
          secondary={
            entry.tabs.active === undefined ? undefined : (
              <WideTabs
                data={data}
                lemmaId={entry.leftLemmaId}
                tabs={entry.tabs}
                searchText={searchText}
              />
            )
          }
        >
          <WordView
            data={data}
            lemmaId={entry.leftLemmaId}
            searchText={searchText}
          />
        </Frame>
      </>
    );
  }
  // the whole frame slides (a transition inside it never fires, as each route mounts its own frame).
  // the wordmark and bottom bar are named in the frame so they stay still.
  return (
    <>
      <RecordSearch searchText={searchText} />
      {/* keyed on the view, so changing view mounts a fresh frame and the slide has something to leave and something to enter */}
      <SlideTransition key={entry.view}>
        <Frame>
          <ViewStrip
            data={data}
            current={entry.view}
            strip={entry.strip}
            searchText={searchText}
          >
            {viewFor(data, target, entry, searchText)}
          </ViewStrip>
        </Frame>
      </SlideTransition>
    </>
  );
}
