import { cn } from "cn";
import type { ComponentProps } from "react";

type EmptyStateProps = ComponentProps<"div"> & {
  /** what is missing, in a few words */
  title: string;
  /** what the user can do next */
  hint: string;
};

/**
 * a calm message for a pane with nothing in it yet.
 * @param props the div props
 * @param props.title what is missing
 * @param props.hint what to do next
 * @param props.children an optional extra under the hint, such as a sample
 * @param props.className extra classes
 * @returns the empty state element
 */
export function EmptyState({
  title,
  hint,
  className,
  children,
  ...props
}: EmptyStateProps): React.JSX.Element {
  return (
    <div
      className={cn(
        "flex flex-col items-center gap-1 px-6 py-16 text-center",
        className,
      )}
      {...props}
    >
      <p className="text-base text-foreground">{title}</p>
      <p className="text-sm text-muted-foreground">{hint}</p>
      {children}
    </div>
  );
}
