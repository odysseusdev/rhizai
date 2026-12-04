import { startTransition, useEffect, useState } from "react";

/** how long typing has to pause before the results change, in milliseconds */
export const SETTLE_DELAY_MS = 200;

/**
 * follows the text once typing pauses, so results do not flicker on every key. the first value, and an emptied
 * box, apply straight away, so a reload or a cleared search never waits.
 * @param text the text as typed
 * @returns the text, a short pause after it last changed
 */
export function useSettledText(text: string): string {
  const [settled, setSettled] = useState<string>(text);

  useEffect(() => {
    if (text.trim() === "") {
      setSettled(text);
      return;
    }
    // a transition, so the results can crossfade and typing is never held up by the update
    const timer = setTimeout(
      () => startTransition(() => setSettled(text)),
      SETTLE_DELAY_MS,
    );
    return () => clearTimeout(timer);
  }, [text]);

  return text.trim() === "" ? text : settled;
}
