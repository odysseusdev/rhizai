import { cn } from "cn";
import type { ReactNode } from "react";
import { patternPath, rootPath, wordPath } from "@/routes/entry-paths";
import { showsTransliteration } from "@/state/reading-mode";
import { useReadingMode } from "@/state/reading-mode-provider";
import type { NavigationDirection } from "../../lib/navigation-direction";
import type { Lemma, Pattern, Root } from "../../lib/schema";
import { glossForQuery } from "../../lib/search/gloss-for-query";
import { latinRootLetters } from "../../lib/search/latin-root-letters";
import { Arabic } from "./arabic";
import { DirectedLink } from "./directed-link";
import { partOfSpeechName } from "./part-of-speech";
import { TransliterationText } from "./transliteration";

type ResultRowProps = {
  /** where the row goes */
  to: string;
  /** the english meaning, on top */
  title: ReactNode;
  /**
   * the word's transliteration, which comes first in the line under the title. it is left out, with no dot after
   * it, when the reading mode hides transliteration.
   */
  transliteration?: string;
  /** the rest of the line under the title. empty parts are left out and the rest are joined with a dot. */
  subtitle: ReactNode[];
  /** the arabic, on the trailing side */
  arabic: string;
  /** colour for the arabic, such as the pattern colour */
  arabicClassName?: string;
  /** marks the row for the entry being looked at: highlighted, and announced to screen readers */
  current?: boolean;
  /** set when following the row changes the view in place, so the view slides that way. left out for a plain link. */
  direction?: NavigationDirection;
};

/**
 * one row in a list of words, roots or patterns. the whole row is a link, at least 64px tall.
 * @param props the row props
 * @param props.to the address it opens
 * @param props.title the english meaning
 * @param props.transliteration the word's transliteration, shown first when the reading mode allows it
 * @param props.subtitle the other parts of the line under the title
 * @param props.arabic the arabic text
 * @param props.arabicClassName extra classes for the arabic
 * @param props.current whether this is the entry in view
 * @param props.direction which way the view slides when the row is followed, if it should
 * @returns the list item
 */
export function ResultRow({
  to,
  title,
  transliteration,
  subtitle,
  arabic,
  arabicClassName,
  current = false,
  direction,
}: ResultRowProps): React.JSX.Element {
  const { mode } = useReadingMode();
  // decided here, so a mode that hides transliteration leaves no empty part (and no dot) in the line
  const lead: ReactNode =
    transliteration !== undefined && showsTransliteration(mode) ? (
      <TransliterationText key="transliteration">
        {transliteration}
      </TransliterationText>
    ) : undefined;
  const parts: ReactNode[] = [lead, ...subtitle].filter(
    (part) => part !== null && part !== undefined && part !== "",
  );
  return (
    <li className="border-border border-b last:border-b-0">
      <DirectedLink
        to={to}
        direction={direction}
        aria-current={current ? "true" : undefined}
        className={cn(
          "flex min-h-16 items-center justify-between gap-4 px-4 py-2 text-foreground outline-none hover:bg-accent focus-visible:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset",
          // the highlight is not colour alone: a bar on the leading edge as well
          current && "border-s-4 border-s-primary bg-accent",
        )}
      >
        <span className="flex min-w-0 flex-col">
          <span className="text-base">{title}</span>
          {parts.length > 0 && (
            <span className="text-sm text-muted-foreground">
              {parts.map((part, position) => (
                // the parts are a fixed short list that never reorders
                // biome-ignore lint/suspicious/noArrayIndexKey: see above
                <span key={position}>
                  {position > 0 && " · "}
                  {part}
                </span>
              ))}
            </span>
          )}
        </span>
        <Arabic size="row" className={cn("shrink-0", arabicClassName)}>
          {arabic}
        </Arabic>
      </DirectedLink>
    </li>
  );
}

type WordResultRowProps = {
  lemma: Lemma;
  lemmaId: number;
  /** what the user searched, passed on so the word can say which form they typed */
  searchText: string;
  /** what an inflected form is, when the search reached this word through one */
  formLabel?: string;
};

/**
 * a row for a word: the meaning that matched the search (or its first), its transliteration and part of speech (or the form searched), and its arabic.
 * @param props the row props
 * @param props.lemma the word
 * @param props.lemmaId the word's id
 * @param props.searchText the search text
 * @param props.formLabel what kind of form the search typed, when it was one
 * @returns the row
 */
export function WordResultRow({
  lemma,
  lemmaId,
  searchText,
  formLabel,
}: WordResultRowProps): React.JSX.Element {
  return (
    <ResultRow
      to={wordPath(lemmaId, searchText)}
      title={glossForQuery(lemma.glosses, searchText) ?? lemma.headword}
      transliteration={lemma.transliteration}
      subtitle={[formLabel ?? partOfSpeechName(lemma.partOfSpeech)]}
      arabic={lemma.headword}
    />
  );
}

type RootResultRowProps = {
  root: Root;
  rootId: number;
  searchText: string;
};

/**
 * a row for a root: its core idea (or its letters when it has none), the letters in latin script, and the root in arabic.
 * @param props the row props
 * @param props.root the root
 * @param props.rootId the root's id
 * @param props.searchText the search text
 * @returns the row
 */
export function RootResultRow({
  root,
  rootId,
  searchText,
}: RootResultRowProps): React.JSX.Element {
  const latin: string = latinRootLetters(root.letters);
  return (
    <ResultRow
      to={rootPath(rootId, searchText)}
      title={root.gloss ?? <TransliterationText>{latin}</TransliterationText>}
      subtitle={
        root.gloss === undefined
          ? ["root"]
          : [
              "root",
              <TransliterationText key="latin">{latin}</TransliterationText>,
            ]
      }
      arabic={root.letters}
    />
  );
}

type PatternResultRowProps = {
  pattern: Pattern;
  patternId: number;
  searchText: string;
  /** a word that uses the pattern, for "as in" */
  example?: Lemma;
};

/**
 * a row for a pattern: its plain meaning, an example word, and the template in the pattern colour.
 * @param props the row props
 * @param props.pattern the pattern
 * @param props.patternId the pattern's id
 * @param props.searchText the search text
 * @param props.example a word that uses it
 * @returns the row
 */
export function PatternResultRow({
  pattern,
  patternId,
  searchText,
  example,
}: PatternResultRowProps): React.JSX.Element {
  return (
    <ResultRow
      to={patternPath(patternId, searchText)}
      title={pattern.meaning}
      subtitle={[
        example === undefined ? undefined : (
          <>
            as in <Arabic size="inline">{example.headword}</Arabic>
          </>
        ),
      ]}
      arabic={pattern.template}
      arabicClassName="text-pattern-foreground"
    />
  );
}
