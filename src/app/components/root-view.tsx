import { type RefObject, useState } from "react";
import { Button } from "@/components/ui/button";
import { orderRootMembers } from "../../lib/root-members";
import type { DictionaryData } from "../../lib/schema";
import { latinRootLetters } from "../../lib/search/latin-root-letters";
import { Arabic } from "./arabic";
import { EntryHeader } from "./entry-header";
import { MemberRow } from "./member-row";
import { partOfSpeechName } from "./part-of-speech";
import { SourceLine } from "./source-line";

/** how many words the root view lists before "Show all" */
export const ROOT_WORDS_SHOWN = 10;

type RootViewProps = {
  data: DictionaryData;
  rootId: number;
  searchText: string;
  /** the word the user came from, which is highlighted in the list */
  currentLemmaId?: number;
  /** on wide screens the word list picks keep the root tab open */
  keepTab?: boolean;
  /** shown beside a word on a wide screen: no page title of its own, and its heading is one level down */
  embedded?: boolean;
  /** given the heading element, for the wide tabs to move focus to */
  headingRef?: RefObject<HTMLHeadingElement | null>;
};

/**
 * the root view: the root, its core idea (when it has one), the words built from it with their patterns, and the source link.
 * the words are in reading order (see `orderRootMembers`). the list starts with a few words and a button shows the rest.
 * @param props the view props
 * @param props.data the dictionary
 * @param props.rootId the root's id
 * @param props.searchText what was searched
 * @param props.currentLemmaId the word to highlight
 * @param props.embedded whether it sits beside a word, so it leaves the page title and top heading to the word
 * @param props.headingRef given the heading element
 * @param props.keepTab whether picking a word keeps the root tab open (wide screens)
 * @returns the root view, or null when the id is not a root
 */
export function RootView({
  data,
  rootId,
  searchText,
  currentLemmaId,
  keepTab = false,
  embedded = false,
  headingRef,
}: RootViewProps): React.JSX.Element | null {
  const [showAll, setShowAll] = useState<boolean>(false);
  const root = data.roots[rootId];
  if (root === undefined) {
    return null;
  }
  const orderedIds: number[] = orderRootMembers(data, root.memberIds);
  const memberIds: number[] = showAll
    ? orderedIds
    : orderedIds.slice(0, ROOT_WORDS_SHOWN);
  const hasMore: boolean = root.memberIds.length > ROOT_WORDS_SHOWN;

  return (
    <article className="flex flex-col gap-6 pb-4">
      {!embedded && <title>{`${root.letters} · rhizai`}</title>}
      <EntryHeader
        entryKey={`root:${rootId}`}
        label="Root"
        arabic={root.letters}
        transliteration={latinRootLetters(root.letters)}
        pill={root.gloss}
        pillTone="root"
        headingLevel={embedded ? 2 : 1}
        headingRef={headingRef}
      />
      <section
        aria-labelledby="root-words"
        className="flex flex-col gap-2 px-4"
      >
        <div className="flex items-baseline justify-between">
          <h2 id="root-words" className="text-base text-muted-foreground">
            Words from this root
          </h2>
          {hasMore && (
            <Button
              variant="link"
              className="text-base"
              aria-expanded={showAll}
              onClick={() => setShowAll(!showAll)}
            >
              {showAll ? "Show fewer" : "Show all"}
            </Button>
          )}
        </div>
        <ul className="overflow-hidden rounded-xl border border-border bg-card">
          {memberIds.map((lemmaId) => (
            <MemberRow
              key={lemmaId}
              data={data}
              lemmaId={lemmaId}
              searchText={searchText}
              currentLemmaId={currentLemmaId}
              keepTab={keepTab ? "root" : undefined}
              subtitle={(lemma) => {
                const pattern =
                  lemma.patternId === undefined
                    ? undefined
                    : data.patterns[lemma.patternId];
                return (
                  <>
                    {pattern !== undefined && (
                      <>
                        <Arabic
                          size="inline"
                          className="text-pattern-foreground"
                        >
                          {pattern.template}
                        </Arabic>{" "}
                      </>
                    )}
                    {partOfSpeechName(lemma.partOfSpeech)}
                  </>
                );
              }}
            />
          ))}
        </ul>
      </section>
      <SourceLine pageTitle={root.letters} />
    </article>
  );
}
