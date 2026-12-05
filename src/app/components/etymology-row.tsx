import type { DictionaryData } from "../../lib/schema";
import { DetailFileRow } from "./detail-file-row";
import { TextWithArabic } from "./text-with-arabic";

type EtymologyRowProps = {
  /** the word whose etymology to show */
  lemmaId: number;
  /** the dictionary, so arabic naming another word links to it. leave out for plain text. */
  data?: DictionaryData;
};

/**
 * the "Etymology" row: where the word comes from, as Wiktionary words it. it is plain text, shown whole.
 * @param props the row props
 * @param props.lemmaId the word's id
 * @param props.data the dictionary, for links
 * @returns the row element
 */
export function EtymologyRow({
  lemmaId,
  data,
}: EtymologyRowProps): React.JSX.Element {
  return (
    <DetailFileRow title="Etymology" fileName="etymology" lemmaId={lemmaId}>
      {(text) => (
        <p className="text-base leading-7 whitespace-pre-line text-foreground">
          <TextWithArabic
            links={
              data === undefined ? undefined : { data, fromLemmaId: lemmaId }
            }
          >
            {text}
          </TextWithArabic>
        </p>
      )}
    </DetailFileRow>
  );
}
