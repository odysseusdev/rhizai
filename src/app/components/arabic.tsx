import { cn } from "cn";
import type { ComponentProps } from "react";
import { showsHarakat } from "@/state/reading-mode";
import { useReadingMode } from "@/state/reading-mode-provider";
import { stripHarakat } from "../../lib/arabic/strip-harakat";

/**
 * each arabic size and the default tailwind text size it uses. standalone sizes stay at or above
 * 22px and inline stays at or above 19px, so tashkeel stays legible.
 */
export const ARABIC_SIZE_CLASSES = {
  hero: "text-6xl",
  row: "text-3xl",
  ui: "text-2xl",
  inline: "text-xl",
} as const;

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
  return (
    <span
      lang="ar"
      dir="rtl"
      className={cn(ARABIC_SIZE_CLASSES[size], className)}
      {...props}
    >
      {showsHarakat(mode) ? children : stripHarakat(children)}
    </span>
  );
}
