import { splitArabicRuns } from "../../lib/split-arabic-runs";
import { Arabic } from "./arabic";

type TextWithArabicProps = {
  /** plain text that may hold arabic. it is shown as text, never read as html. */
  children: string;
};

/**
 * plain text with its arabic shown in the arabic face and following the reading mode.
 * the text goes in as text nodes, so anything that looks like markup is shown as written.
 * @param props the props
 * @param props.children the text
 * @returns the text as a fragment
 */
export function TextWithArabic({
  children,
}: TextWithArabicProps): React.JSX.Element {
  return (
    <>
      {splitArabicRuns(children).map((run, position) =>
        run.isArabic ? (
          // the runs are cut from one string and never reorder
          // biome-ignore lint/suspicious/noArrayIndexKey: see above
          <Arabic key={position} size="inline">
            {run.text}
          </Arabic>
        ) : (
          // biome-ignore lint/suspicious/noArrayIndexKey: see above
          <span key={position}>{run.text}</span>
        ),
      )}
    </>
  );
}
