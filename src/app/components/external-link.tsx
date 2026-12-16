import type { VariantProps } from "class-variance-authority";
import { cn } from "cn";
import type { ComponentProps } from "react";
import { buttonVariants } from "@/components/ui/button";

type NewTabAnchorProps = Omit<ComponentProps<"a">, "target" | "rel">;

/**
 * an unstyled link to another site. it opens in a new tab and says so to screen readers.
 * @param props the anchor props
 * @param props.children the link text
 * @returns the link element
 */
function NewTabAnchor({
  children,
  ...props
}: NewTabAnchorProps): React.JSX.Element {
  return (
    <a target="_blank" rel="noopener noreferrer" {...props}>
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

/**
 * a link to another site, styled as a text link. it opens in a new tab and says so to screen readers.
 * @param props the anchor props
 * @param props.className extra classes
 * @returns the link element
 */
export function ExternalLink({
  className,
  ...props
}: NewTabAnchorProps): React.JSX.Element {
  return (
    <NewTabAnchor
      className={cn(
        "text-primary underline underline-offset-4 hover:text-foreground",
        className,
      )}
      {...props}
    />
  );
}

type ExternalLinkButtonProps = NewTabAnchorProps &
  VariantProps<typeof buttonVariants>;

/**
 * a link to another site that looks like a button. it opens in a new tab and says so to screen readers.
 * it stays a real link (not a button with a link's address) so assistive technology announces it as one.
 * @param props the anchor props
 * @param props.variant which button style it takes
 * @param props.size which button size it takes
 * @param props.className extra classes
 * @returns the link element, drawn as a button
 */
export function ExternalLinkButton({
  variant,
  size,
  className,
  ...props
}: ExternalLinkButtonProps): React.JSX.Element {
  return (
    <NewTabAnchor
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}
