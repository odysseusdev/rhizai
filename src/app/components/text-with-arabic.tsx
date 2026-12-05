import { Link } from "react-router";
import { wordPath } from "@/routes/entry-paths";
import { searchPath } from "@/state/use-search-text";
import {
  type ArabicLinkTarget,
  type LinkedSegment,
  linkArabicRun,
} from "../../lib/resolve-arabic-link";
import type { DictionaryData } from "../../lib/schema";
import { splitArabicRuns } from "../../lib/split-arabic-runs";
import { Arabic } from "./arabic";

/** what is needed to turn arabic in the text into links to the words it names */
export type ArabicLinks = {
  /** the dictionary the words are looked up in */
  data: DictionaryData;
  /** the word whose page the text is on, which never links to itself */
  fromLemmaId: number;
};

type TextWithArabicProps = {
  /** plain text that may hold arabic. it is shown as text, never read as html. */
  children: string;
  /** when given, arabic that names a word in the dictionary becomes a link to it. leave out for plain text. */
  links?: ArabicLinks;
};

/** the dotted underline of a link in text: the text colour, so no new colour, and it is not colour alone */
const LINK_CLASSES =
  "rounded-sm underline decoration-dotted decoration-1 underline-offset-4 outline-none hover:decoration-solid focus-visible:ring-3 focus-visible:ring-ring/50";

/**
 * where a link goes.
 * @param target the target
 * @returns the address
 */
function addressOf(target: ArabicLinkTarget): string {
  return target.kind === "word"
    ? wordPath(target.lemmaId)
    : searchPath(target.text);
}

/**
 * one stretch of arabic: a link when it names a word, plain arabic otherwise.
 * @param props the props
 * @param props.segment the stretch and where it leads
 * @returns the arabic, linked or not
 */
function ArabicSegment({
  segment,
}: {
  segment: LinkedSegment;
}): React.JSX.Element {
  const arabic: React.JSX.Element = (
    <Arabic size="inline">{segment.text}</Arabic>
  );
  return segment.target === undefined ? (
    arabic
  ) : (
    <Link to={addressOf(segment.target)} className={LINK_CLASSES}>
      {arabic}
    </Link>
  );
}

/**
 * plain text with its arabic shown in the arabic face and following the reading mode.
 * the text goes in as text nodes, so anything that looks like markup is shown as written.
 * with `links`, arabic that names a word in the dictionary is a link to that word, or to the search results when several words share it.
 * @param props the props
 * @param props.children the text
 * @param props.links the dictionary to link into, or leave out for no links
 * @returns the text as a fragment
 */
export function TextWithArabic({
  children,
  links,
}: TextWithArabicProps): React.JSX.Element {
  return (
    <>
      {splitArabicRuns(children).map((run, position) => {
        if (!run.isArabic) {
          // the runs are cut from one string and never reorder
          // biome-ignore lint/suspicious/noArrayIndexKey: see above
          return <span key={position}>{run.text}</span>;
        }
        const segments: LinkedSegment[] =
          links === undefined
            ? [{ text: run.text }]
            : linkArabicRun(links.data, run.text, links.fromLemmaId);
        return segments.map((segment, segmentPosition) => (
          <ArabicSegment
            // the segments are cut from one run and never reorder
            // biome-ignore lint/suspicious/noArrayIndexKey: see above
            key={`${position}-${segmentPosition}`}
            segment={segment}
          />
        ));
      })}
    </>
  );
}
