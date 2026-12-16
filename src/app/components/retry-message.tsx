import { cn } from "cn";
import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";

type RetryMessageProps = ComponentProps<"div"> & {
  /** what did not load, in plain words */
  heading: string;
  /** called when the user asks to try again */
  onRetry: () => void;
  /** centred for a whole view, from the start for a section inside one */
  align?: "center" | "start";
};

/**
 * says something did not load, in plain words, with a button to try again. never a raw error.
 * @param props the message props
 * @param props.heading what did not load
 * @param props.onRetry called by the button
 * @param props.align centred for a view, from the start for a section
 * @param props.className extra classes
 * @returns the alert element
 */
export function RetryMessage({
  heading,
  onRetry,
  align = "start",
  className,
  ...props
}: RetryMessageProps): React.JSX.Element {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col",
        align === "center"
          ? "items-center gap-1 px-6 py-16 text-center"
          : "items-start gap-2",
        className,
      )}
      {...props}
    >
      <p className="text-base text-foreground">{heading}</p>
      <p className="text-sm text-muted-foreground">
        Check your connection and try again.
      </p>
      <Button
        onClick={onRetry}
        className={align === "center" ? "mt-3" : undefined}
      >
        Try again
      </Button>
    </div>
  );
}
