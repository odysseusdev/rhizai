import type { DictionaryData } from "../../lib/schema";
import { splitGlosses } from "../../lib/split-glosses";
import { DetailFileRow } from "./detail-file-row";
import { type ArabicLinks, TextWithArabic } from "./text-with-arabic";

type MoreMeaningsRowProps = {
  /** the word whose extra meanings to show */
  lemmaId: number;
  /** the dictionary, so arabic naming another word links to it. leave out for plain text. */
  data?: DictionaryData;
};

/**
 * the "More meanings" row: the meanings past the first three, in order. plain meanings are listed first and notes that
 * only point at another word or form (such as "verbal noun of ...") follow them in smaller text.
 * @param props the row props
 * @param props.lemmaId the word's id
 * @param props.data the dictionary, for links
 * @returns the row element
 */
export function MoreMeaningsRow({
  lemmaId,
  data,
}: MoreMeaningsRowProps): React.JSX.Element {
  const links: ArabicLinks | undefined =
    data === undefined ? undefined : { data, fromLemmaId: lemmaId };
  return (
    <DetailFileRow
      title="More meanings"
      fileName="moreMeanings"
      lemmaId={lemmaId}
    >
      {(glosses) => {
        const { meanings, notes } = splitGlosses(glosses);
        return (
          <div className="flex flex-col gap-3">
            {meanings.length > 0 && (
              <ol className="flex list-decimal flex-col gap-2 ps-6 text-base leading-7 text-foreground marker:text-muted-foreground">
                {meanings.map((meaning) => (
                  <li key={meaning}>
                    <TextWithArabic links={links}>{meaning}</TextWithArabic>
                  </li>
                ))}
              </ol>
            )}
            {notes.length > 0 && (
              <ul className="flex flex-col gap-1 text-sm text-muted-foreground">
                {notes.map((note) => (
                  <li key={note}>
                    <TextWithArabic links={links}>{note}</TextWithArabic>
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      }}
    </DetailFileRow>
  );
}
