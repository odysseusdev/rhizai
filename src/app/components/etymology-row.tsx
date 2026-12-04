import { DetailFileRow } from "./detail-file-row";
import { TextWithArabic } from "./text-with-arabic";

type EtymologyRowProps = {
  /** the word whose etymology to show */
  lemmaId: number;
};

/**
 * the "Etymology" row: where the word comes from, as Wiktionary words it. it is plain text, shown whole.
 * @param props the row props
 * @param props.lemmaId the word's id
 * @returns the row element
 */
export function EtymologyRow({
  lemmaId,
}: EtymologyRowProps): React.JSX.Element {
  return (
    <DetailFileRow title="Etymology" fileName="etymology" lemmaId={lemmaId}>
      {(text) => (
        <p className="text-base leading-7 whitespace-pre-line text-foreground">
          <TextWithArabic>{text}</TextWithArabic>
        </p>
      )}
    </DetailFileRow>
  );
}
