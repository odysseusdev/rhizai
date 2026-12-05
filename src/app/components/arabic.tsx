import { cn } from "cn";
import type { ComponentProps } from "react";
import { arabicForMode } from "@/state/reading-mode";
import { useReadingMode } from "@/state/reading-mode-provider";
import { stripHarakat } from "../../lib/arabic/strip-harakat";

/**
 * each arabic size and the utility that sets it (see `index.css`): tailwind's default text size for that place times the user's
 * arabic text size setting, which is never below 1. standalone sizes stay at or above 22px and inline at or above 19px, so tashkeel stays legible.
 */
export const ARABIC_SIZE_CLASSES = {
  hero: "arabic-hero",
  row: "arabic-row",
  ui: "arabic-ui",
  inline: "arabic-inline",
} as const;

/**
 * the sizes that sit beside english text in a row, which are nudged down a little. the face's line box centres on the
 * letter bodies, but the marks above them (hamza, fatha) pull what the eye reads as the middle upwards, so beside english the
 * arabic looked high. 0.06em is about 2px at row size, measured from the font's metrics.
 */
const BESIDE_ENGLISH_NUDGE: Readonly<
  Partial<Record<keyof typeof ARABIC_SIZE_CLASSES, string>>
> = {
  row: "relative top-[0.06em]",
  ui: "relative top-[0.06em]",
};

export type ArabicSize = keyof typeof ARABIC_SIZE_CLASSES;

type ArabicProps = Omit<ComponentProps<"span">, "children"> & {
  children: string;
  size: ArabicSize;
};

/**
 * shows arabic text in the naskh face, with harakat or without them depending on the reading mode.
 * @param props the span props
 * @param props.children the arabic text, vowelled or not
 * @param props.size where it sits, which sets the text size
 * @param props.className extra classes
 * @returns the arabic element
 */
export function Arabic({
  children,
  size,
  className,
  ...props
}: ArabicProps): React.JSX.Element {
  const { mode } = useReadingMode();
  const shown: string = arabicForMode(children, mode);
  // marks only need the taller line in amiri (see `index.css`) when the text being shown has any
  const hasMarks: boolean = stripHarakat(shown) !== shown;
  return (
    <span
      lang="ar"
      dir="rtl"
      className={cn(
        ARABIC_SIZE_CLASSES[size],
        BESIDE_ENGLISH_NUDGE[size],
        hasMarks && "arabic-marked",
        className,
      )}
      {...props}
    >
      {shown}
    </span>
  );
}
