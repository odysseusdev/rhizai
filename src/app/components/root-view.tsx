import { useState } from "react";
import { Button } from "@/components/ui/button";
import { wordPath } from "@/routes/entry-paths";
import { orderRootMembers } from "../../lib/root-members";
import type { DictionaryData } from "../../lib/schema";
import { latinRootLetters } from "../../lib/search/latin-root-letters";
import { plainGloss } from "../../lib/split-glosses";
import { Arabic } from "./arabic";
import { EntryHeader } from "./entry-header";
import { partOfSpeechName } from "./part-of-speech";
import { ResultRow } from "./result-row";
import { SourceLine } from "./source-line";
import { Transliteration } from "./transliteration";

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
          {memberIds.map((lemmaId) => {
            const lemma = data.lemmas[lemmaId];
            if (lemma === undefined) {
              return null;
            }
            const pattern =
              lemma.patternId === undefined
                ? undefined
                : data.patterns[lemma.patternId];
            return (
              <ResultRow
                key={lemmaId}
                to={wordPath(lemmaId, searchText, keepTab ? "root" : undefined)}
                title={plainGloss(lemma.glosses) ?? lemma.headword}
                subtitle={[
                  lemma.transliteration === undefined ? undefined : (
                    <Transliteration key="transliteration">
                      {lemma.transliteration}
                    </Transliteration>
                  ),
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
                  </>,
                ]}
                arabic={lemma.headword}
                current={lemmaId === currentLemmaId}
                // on narrow screens the word opens in place of this view, so it slides back to the start of the strip
                direction={keepTab ? undefined : "back"}
              />
            );
          })}
        </ul>
      </section>
      <SourceLine pageTitle={root.letters} />
    </article>
  );
}
