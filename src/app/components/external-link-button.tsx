import type { VariantProps } from "class-variance-authority";
import { cn } from "cn";
import type { ComponentProps } from "react";
import { buttonVariants } from "@/components/ui/button";

type ExternalLinkButtonProps = Omit<ComponentProps<"a">, "target" | "rel"> &
  VariantProps<typeof buttonVariants>;

/**
 * a link to another site that looks like a button. it opens in a new tab and says so to screen readers.
 * it stays a real link (not a button with a link's address) so assistive technology announces it as one.
 * @param props the anchor props
 * @param props.variant which button style it takes
 * @param props.size which button size it takes
 * @param props.className extra classes
 * @param props.children the label, usually an icon and text
 * @returns the link element, drawn as a button
 */
export function ExternalLinkButton({
  variant,
  size,
  className,
  children,
  ...props
}: ExternalLinkButtonProps): React.JSX.Element {
  return (
    <a
      target="_blank"
      rel="noopener noreferrer"
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    >
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
