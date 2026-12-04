import { cn } from "cn";
import { type ReactNode, useRef } from "react";
import { arabicForMode } from "@/state/reading-mode";
import { useReadingMode } from "@/state/reading-mode-provider";
import { useEntryFocus } from "@/state/use-entry-focus";
import { Arabic } from "./arabic";
import { CopyButton } from "./copy-button";
import { Transliteration } from "./transliteration";

type EntryHeaderProps = {
  /** the small label on top, such as "Noun" or "Root". it is shown in capitals. */
  label: string;
  /** the arabic at hero size */
  arabic: string;
  /** the transliteration under it. left out when there is none. */
  transliteration?: string;
  /** the pill under it. leave it out for no pill. */
  pill?: ReactNode;
  /** which colours the pill uses: neutral for words, root, or pattern */
  pillTone?: "neutral" | "root" | "pattern";
  /** extra lines under the pill, such as notes on the word. */
  children?: ReactNode;
  /** which entry this is, such as `word:12`. when it changes the heading takes focus and the entry scrolls to the top. */
  entryKey: string;
  /** the arabic is the page's h1. when a second entry shares the page (the wide right pane) it is an h2. */
  headingLevel?: 1 | 2;
};

const PILL_TONES: Record<NonNullable<EntryHeaderProps["pillTone"]>, string> = {
  neutral: "bg-secondary text-secondary-foreground",
  root: "bg-root text-root-foreground",
  pattern: "bg-pattern text-pattern-foreground",
};

/**
 * the top of a word, root or pattern view: a small label, the arabic at hero size with a copy button beside it, the transliteration, and one pill with the meaning.
 * the button copies the arabic as the reading mode shows it, and sits outside the heading so the heading's name stays the word.
 * @param props the header props
 * @param props.children extra lines under the pill
 * @param props.entryKey which entry it is, for moving focus
 * @param props.label the small label
 * @param props.arabic the arabic text
 * @param props.transliteration the transliteration, if any
 * @param props.pill the pill content, if any
 * @param props.pillTone the pill's colours
 * @param props.headingLevel 1 for the main entry, 2 for one beside it
 * @returns the header element
 */
export function EntryHeader({
  label,
  arabic,
  transliteration,
  pill,
  pillTone = "neutral",
  entryKey,
  headingLevel = 1,
  children,
}: EntryHeaderProps): React.JSX.Element {
  const Heading = headingLevel === 1 ? "h1" : "h2";
  const heading = useRef<HTMLHeadingElement>(null);
  // only the page's own heading takes focus on opening. a heading beside it (wide right pane) is moved to by its tabs.
  useEntryFocus({ heading, entryKey, enabled: headingLevel === 1 });
  const { mode } = useReadingMode();
  const copyText: string = arabicForMode(arabic, mode);
  return (
    <header className="flex flex-col items-center gap-1 px-4 pt-7 text-center">
      <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
        {label}
      </p>
      {/* wraps, so on a narrow screen the button drops under a wide word. the copy status takes its own row under both. */}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-x-1">
        <Heading
          ref={heading}
          tabIndex={-1}
          className="scroll-mt-24 outline-none"
        >
          <Arabic size="hero">{arabic}</Arabic>
        </Heading>
        <CopyButton text={copyText} label={`Copy Arabic: ${copyText}`} />
      </div>
      {transliteration !== undefined && (
        <Transliteration className="text-base text-foreground">
          {transliteration}
        </Transliteration>
      )}
      {pill !== undefined && (
        <p
          className={cn(
            "mt-3 max-w-prose rounded-2xl px-4 py-2 text-base",
            PILL_TONES[pillTone],
          )}
        >
          {pill}
        </p>
      )}
      {children}
    </header>
  );
}
