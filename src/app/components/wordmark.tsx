import { cn } from "cn";
import type { ComponentProps } from "react";

type WordmarkProps = ComponentProps<"span"> & {
  /** header is the small one in the frame, landing is the big one */
  size: "header" | "landing";
};

/**
 * the lowercase `rhizai` wordmark. `text-box` trims the font's tall built-in line metrics so it centres properly.
 * @param props the span props
 * @param props.size which size to show
 * @param props.className extra classes
 * @returns the wordmark element
 */
export function Wordmark({
  size,
  className,
  ...props
}: WordmarkProps): React.JSX.Element {
  return (
    <span
      className={cn(
        "inline-block font-display font-bold text-foreground [text-box:trim-both_cap_alphabetic]",
        size === "header" ? "text-3xl" : "text-6xl",
        className,
      )}
      {...props}
    >
      rhizai
    </span>
  );
}
