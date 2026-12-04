import { cn } from "cn";
import type { ComponentProps } from "react";

type ExternalLinkProps = Omit<ComponentProps<"a">, "target" | "rel">;

/**
 * a link to another site. it opens in a new tab and says so to screen readers.
 * @param props the anchor props
 * @param props.className extra classes
 * @param props.children the link text
 * @returns the link element
 */
export function ExternalLink({
  className,
  children,
  ...props
}: ExternalLinkProps): React.JSX.Element {
  return (
    <a
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "text-primary underline underline-offset-4 hover:text-foreground",
        className,
      )}
      {...props}
    >
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
