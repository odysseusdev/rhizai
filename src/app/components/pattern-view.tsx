import { wordPath } from "@/routes/entry-paths";
import type { DictionaryData } from "../../lib/schema";
import { plainGloss } from "../../lib/split-glosses";
import { Arabic } from "./arabic";
import { EntryHeader } from "./entry-header";
import { ResultRow } from "./result-row";
import { SourceLine } from "./source-line";
import { Transliteration } from "./transliteration";

type PatternViewProps = {
  data: DictionaryData;
  patternId: number;
  searchText: string;
  /** the word the user came from. it is highlighted if it is one of the examples. */
  currentLemmaId?: number;
  /** on wide screens the word list picks keep the pattern tab open */
  keepTab?: boolean;
  /** shown beside a word on a wide screen: no page title of its own, and its heading is one level down */
  embedded?: boolean;
};

/**
 * the pattern view: the template, its plain meaning, example words from different roots (each with its root), and a note that
 * the meanings are written for the app.
 * @param props the view props
 * @param props.data the dictionary
 * @param props.patternId the pattern's id
 * @param props.searchText what was searched
 * @param props.currentLemmaId the word to highlight
 * @param props.embedded whether it sits beside a word, so it leaves the page title and top heading to the word
 * @param props.keepTab whether picking a word keeps the pattern tab open (wide screens)
 * @returns the pattern view, or null when the id is not a pattern
 */
export function PatternView({
  data,
  patternId,
  searchText,
  currentLemmaId,
  keepTab = false,
  embedded = false,
}: PatternViewProps): React.JSX.Element | null {
  const pattern = data.patterns[patternId];
  if (pattern === undefined) {
    return null;
  }
  return (
    <article className="flex flex-col gap-6 pb-4">
      {!embedded && <title>{`${pattern.template} · rhizai`}</title>}
      <EntryHeader
        entryKey={`pattern:${patternId}`}
        label="Pattern"
        arabic={pattern.template}
        pill={pattern.meaning}
        pillTone="pattern"
        headingLevel={embedded ? 2 : 1}
      />
      <section
        aria-labelledby="pattern-examples"
        className="flex flex-col gap-2 px-4"
      >
        <h2 id="pattern-examples" className="text-base text-muted-foreground">
          Example words
        </h2>
        <ul className="overflow-hidden rounded-xl border border-border bg-card">
          {pattern.exampleIds.map((lemmaId) => {
            const lemma = data.lemmas[lemmaId];
            if (lemma === undefined) {
              return null;
            }
            const root =
              lemma.rootId === undefined ? undefined : data.roots[lemma.rootId];
            return (
              <ResultRow
                key={lemmaId}
                to={wordPath(
                  lemmaId,
                  searchText,
                  keepTab ? "pattern" : undefined,
                )}
                title={plainGloss(lemma.glosses) ?? lemma.headword}
                subtitle={[
                  lemma.transliteration === undefined ? undefined : (
                    <Transliteration key="transliteration">
                      {lemma.transliteration}
                    </Transliteration>
                  ),
                  root === undefined ? undefined : (
                    <Arabic
                      key="root"
                      size="inline"
                      className="text-root-foreground"
                    >
                      {root.letters}
                    </Arabic>
                  ),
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
      <SourceLine>Pattern meanings are written for rhizai.</SourceLine>
    </article>
  );
}
