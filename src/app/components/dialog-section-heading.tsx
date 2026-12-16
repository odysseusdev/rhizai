import { cn } from "cn";
import type { ComponentProps } from "react";
import { EYEBROW_CLASS } from "@/components/eyebrow";

/**
 * the small uppercase label that starts a section of a dialog, such as "Source" or "Appearance".
 * @param props the heading props
 * @param props.className extra classes
 * @returns the heading element
 */
export function DialogSectionHeading({
  className,
  ...props
}: ComponentProps<"h3">): React.JSX.Element {
  return <h3 className={cn(EYEBROW_CLASS, className)} {...props} />;
}
