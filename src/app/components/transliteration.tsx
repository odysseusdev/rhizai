import type { ComponentProps } from "react";
import { showsTransliteration } from "@/state/reading-mode";
import { useReadingMode } from "@/state/reading-mode-provider";

/**
 * shows transliteration in the full reading mode and nothing in the others.
 * @param props the span props
 * @returns the transliteration element, or null when the mode hides it
 */
export function Transliteration(
  props: ComponentProps<"span">,
): React.JSX.Element | null {
  const { mode } = useReadingMode();
  return showsTransliteration(mode) ? <span {...props} /> : null;
}
