import { Arabic } from "./arabic";

type TabSegmentProps = {
  /** the english label, such as "Root" */
  label: string;
  /** the arabic under it, so you can see what is behind the tab without opening it */
  arabic: string;
};

/**
 * what goes inside a view strip segment or a wide tab: the english label over the arabic.
 * @param props the segment props
 * @param props.label the english label
 * @param props.arabic the arabic text
 * @returns the segment content
 */
export function TabSegment({
  label,
  arabic,
}: TabSegmentProps): React.JSX.Element {
  return (
    <span className="flex flex-col items-center leading-tight">
      <span className="text-sm">{label}</span>
      <Arabic size="ui">{arabic}</Arabic>
    </span>
  );
}
