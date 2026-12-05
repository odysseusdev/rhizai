import { patternPath, rootPath } from "@/routes/entry-paths";
import { DETAIL_FLAGS, type DictionaryData } from "../../lib/schema";
import { splitGlosses } from "../../lib/split-glosses";
import { Arabic } from "./arabic";
import { DirectedLink } from "./directed-link";
import { EntryHeader } from "./entry-header";
import { EtymologyRow } from "./etymology-row";
import { FormsRow } from "./forms-row";
import { FormulaLine } from "./formula-line";
import { MoreMeaningsRow } from "./more-meanings-row";
import { partOfSpeechName } from "./part-of-speech";
import { SearchedFormCallout } from "./searched-form-callout";
import { SourceLine } from "./source-line";
import { type ArabicLinks, TextWithArabic } from "./text-with-arabic";

/** the root and pattern chips: a link that dims a little under the pointer and when pressed. tailwind only applies hover where the device can hover, so nothing sticks after a tap. */
const CHIP_CLASSES =
  "flex min-h-11 items-center gap-2 rounded-full px-4 outline-none transition-opacity duration-150 hover:opacity-80 active:opacity-70 focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transition-none";

type WordViewProps = {
  data: DictionaryData;
  lemmaId: number;
  /** what the user searched, for the searched-form callout and for links onwards */
  searchText: string;
};

/**
 * the word view: header, the formula line when the root and pattern are both known, the searched-form callout,
 * links to the root and pattern, and the source line. a missing root or pattern leaves its part out and says nothing.
 * @param props the view props
 * @param props.data the dictionary
 * @param props.lemmaId the word's id
 * @param props.searchText what was searched
 * @returns the word view, or null when the id is not a word
 */
export function WordView({
  data,
  lemmaId,
  searchText,
}: WordViewProps): React.JSX.Element | null {
  const lemma = data.lemmas[lemmaId];
  if (lemma === undefined) {
    return null;
  }
  const root =
    lemma.rootId === undefined ? undefined : data.roots[lemma.rootId];
  const pattern =
    lemma.patternId === undefined ? undefined : data.patterns[lemma.patternId];

  const detailFlags: number = lemma.detailFlags ?? 0;

  // the meaning goes in the pill. notes like "verbal noun of ..." sit under it, so they do not bury the meaning
  const { meanings, notes } = splitGlosses(lemma.glosses);
  const shownMeanings: string[] = meanings.length > 0 ? meanings : notes;
  const shownNotes: string[] = meanings.length > 0 ? notes : [];
  // arabic in the meaning, the notes and the detail rows links to the words it names
  const links: ArabicLinks = { data, fromLemmaId: lemmaId };

  return (
    <article className="flex flex-col gap-6 pb-4">
      <title>{`${lemma.headword} · rhizai`}</title>
      <EntryHeader
        entryKey={`word:${lemmaId}`}
        label={partOfSpeechName(lemma.partOfSpeech)}
        arabic={lemma.headword}
        transliteration={lemma.transliteration}
        pill={
          shownMeanings.length > 0 ? (
            <TextWithArabic links={links}>
              {shownMeanings.join(", ")}
            </TextWithArabic>
          ) : undefined
        }
      >
        {shownNotes.length > 0 && (
          <ul className="mt-3 flex flex-col gap-1 text-center text-sm text-muted-foreground">
            {shownNotes.map((note) => (
              <li key={note}>
                <TextWithArabic links={links}>{note}</TextWithArabic>
              </li>
            ))}
          </ul>
        )}
      </EntryHeader>
      {root?.gloss !== undefined && pattern !== undefined && (
        <FormulaLine
          rootLetters={root.letters}
          rootGloss={root.gloss}
          patternTemplate={pattern.template}
          patternMeaning={pattern.meaning}
          meaning={meanings[0] ?? lemma.glosses[0] ?? lemma.headword}
        />
      )}
      <SearchedFormCallout
        data={data}
        lemmaId={lemmaId}
        searchText={searchText}
      />
      {(root !== undefined || pattern !== undefined) && (
        <p className="flex flex-wrap justify-center gap-3 px-4">
          {root !== undefined && lemma.rootId !== undefined && (
            <DirectedLink
              direction="forward"
              to={rootPath(lemma.rootId, searchText, lemmaId)}
              className={`${CHIP_CLASSES} bg-root text-root-foreground`}
            >
              <span className="text-sm">Root</span>
              <Arabic size="ui">{root.letters}</Arabic>
            </DirectedLink>
          )}
          {pattern !== undefined && lemma.patternId !== undefined && (
            <DirectedLink
              direction="forward"
              to={patternPath(lemma.patternId, searchText, lemmaId)}
              className={`${CHIP_CLASSES} bg-pattern text-pattern-foreground`}
            >
              <span className="text-sm">Pattern</span>
              <Arabic size="ui">{pattern.template}</Arabic>
            </DirectedLink>
          )}
        </p>
      )}
      {detailFlags !== 0 && (
        // keyed on the word so every row starts closed and refetches nothing when another word opens
        <div
          key={lemmaId}
          className="mx-4 flex flex-col divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card"
        >
          {(detailFlags & DETAIL_FLAGS.moreMeanings) !== 0 && (
            <MoreMeaningsRow lemmaId={lemmaId} data={data} />
          )}
          {(detailFlags & DETAIL_FLAGS.forms) !== 0 && (
            <FormsRow
              lemmaId={lemmaId}
              partOfSpeech={lemma.partOfSpeech}
              searchText={searchText}
            />
          )}
          {(detailFlags & DETAIL_FLAGS.etymology) !== 0 && (
            <EtymologyRow lemmaId={lemmaId} data={data} />
          )}
        </div>
      )}
      <SourceLine pageTitle={lemma.pageTitle} />
    </article>
  );
}
