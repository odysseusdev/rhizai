import { Link } from "react-router";
import { patternPath, rootPath } from "@/routes/entry-paths";
import type { DictionaryData } from "../../lib/schema";
import { Arabic } from "./arabic";
import { EntryHeader } from "./entry-header";
import { FormulaLine } from "./formula-line";
import { partOfSpeechName } from "./part-of-speech";
import { SearchedFormCallout } from "./searched-form-callout";
import { SourceLine } from "./source-line";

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

  return (
    <article className="flex flex-col gap-4 pb-4">
      <title>{`${lemma.headword} · rhizai`}</title>
      <EntryHeader
        label={partOfSpeechName(lemma.partOfSpeech)}
        arabic={lemma.headword}
        transliteration={lemma.transliteration}
        pill={lemma.glosses.length > 0 ? lemma.glosses.join(", ") : undefined}
      />
      {root?.gloss !== undefined && pattern !== undefined && (
        <FormulaLine
          rootLetters={root.letters}
          rootGloss={root.gloss}
          patternTemplate={pattern.template}
          patternMeaning={pattern.meaning}
          meaning={lemma.glosses[0] ?? lemma.headword}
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
            <Link
              to={rootPath(lemma.rootId, searchText, lemmaId)}
              className="flex min-h-11 items-center gap-2 rounded-full bg-root px-4 text-root-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <span className="text-sm">Root</span>
              <Arabic size="ui">{root.letters}</Arabic>
            </Link>
          )}
          {pattern !== undefined && lemma.patternId !== undefined && (
            <Link
              to={patternPath(lemma.patternId, searchText, lemmaId)}
              className="flex min-h-11 items-center gap-2 rounded-full bg-pattern px-4 text-pattern-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <span className="text-sm">Pattern</span>
              <Arabic size="ui">{pattern.template}</Arabic>
            </Link>
          )}
        </p>
      )}
      <SourceLine pageTitle={lemma.pageTitle} />
    </article>
  );
}
