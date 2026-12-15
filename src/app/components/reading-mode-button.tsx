import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  nextReadingMode,
  READING_MODE_SETTING,
  type ReadingMode,
  showsHarakat,
} from "@/state/reading-mode";
import { useReadingMode } from "@/state/reading-mode-provider";

/**
 * builds the sentence for the button's name and the live announcement.
 * @param mode the reading mode
 * @returns for example "Reading mode: Full"
 */
function describeMode(mode: ReadingMode): string {
  return `Reading mode: ${READING_MODE_SETTING.labels[mode]}`;
}

/**
 * the round button that cycles the reading mode: full, vowels, bare. it shows a vowelled or plain
 * letter with a tiny mode label, and a polite live region announces the new mode after each press.
 * @returns the button and its live region
 */
export function ReadingModeButton(): React.JSX.Element {
  const { mode, cycleMode } = useReadingMode();
  const [announcement, setAnnouncement] = useState<string>("");

  /** moves to the next mode and announces it */
  function handleClick(): void {
    setAnnouncement(describeMode(nextReadingMode(mode)));
    cycleMode();
  }

  return (
    <>
      <Button
        variant="outline"
        size="icon-lg"
        aria-label={describeMode(mode)}
        data-round-button=""
        onClick={handleClick}
        className="size-14 flex-col gap-0 rounded-full shadow-float"
      >
        {/* the glyph is drawn by css so the only visible text is the label, which the name contains */}
        <span
          aria-hidden="true"
          lang="ar"
          dir="rtl"
          className={`font-arabic text-xl leading-none ${showsHarakat(mode) ? "before:content-['حَ']" : "before:content-['ح']"}`}
        />
        <span aria-hidden="true" className="text-xs leading-none">
          {READING_MODE_SETTING.labels[mode]}
        </span>
      </Button>
      <span role="status" className="sr-only">
        {announcement}
      </span>
    </>
  );
}
