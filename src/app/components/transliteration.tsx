import type { ComponentProps } from "react";
import { showsTransliteration } from "@/state/reading-mode";
import { useReadingMode } from "@/state/reading-mode-provider";
import { useTransliterationStyle } from "@/state/transliteration-style-provider";
import { toSimpleTransliteration } from "../../lib/transliteration/to-simple-transliteration";

type TransliterationProps = Omit<ComponentProps<"span">, "children"> & {
  /** the transliteration as the data holds it (scholarly) */
  children: string;
};

/**
 * writes a transliteration in the chosen style. in the simple style the visible text is hidden from screen readers and
 * the scholarly text is read instead, so digits such as the `2` and `3` are never read out.
 * @param props the span props
 * @param props.children the scholarly transliteration
 * @returns the transliteration
 */
export function TransliterationText({
  children,
  ...props
}: TransliterationProps): React.JSX.Element {
  const { style } = useTransliterationStyle();
  if (style === "scholarly") {
    return <span {...props}>{children}</span>;
  }
  return (
    <span {...props}>
      <span aria-hidden="true">{toSimpleTransliteration(children)}</span>
      <span className="sr-only">{children}</span>
    </span>
  );
}

/**
 * shows transliteration in the full reading mode and nothing in the others, in the chosen style.
 * @param props the span props
 * @returns the transliteration element, or null when the mode hides it
 */
export function Transliteration(
  props: TransliterationProps,
): React.JSX.Element | null {
  const { mode } = useReadingMode();
  return showsTransliteration(mode) ? <TransliterationText {...props} /> : null;
}
