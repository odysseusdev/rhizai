import { cn } from "cn";
import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

type LoadStateProps = ComponentProps<"div"> & {
  /** which part of the page is waiting, so the error can name the right thing */
  status: "loading" | "error";
  /** called when the user asks to try again */
  onRetry: () => void;
};

/**
 * what a view shows while the dictionary files load, or when they could not be loaded.
 * the error is plain words and a retry button, never a raw error.
 * @param props the div props
 * @param props.status loading or error
 * @param props.onRetry called by the retry button
 * @param props.className extra classes
 * @returns the loading or error element
 */
export function LoadState({
  status,
  onRetry,
  className,
  ...props
}: LoadStateProps): React.JSX.Element {
  if (status === "loading") {
    return (
      <div
        role="status"
        className={cn("flex flex-col gap-3 px-4 py-8", className)}
        {...props}
      >
        <p className="text-sm text-muted-foreground">Loading the dictionary…</p>
        <Skeleton className="h-16 w-full rounded-xl" />
        <Skeleton className="h-16 w-full rounded-xl" />
        <Skeleton className="h-16 w-full rounded-xl" />
      </div>
    );
  }
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center gap-1 px-6 py-16 text-center",
        className,
      )}
      {...props}
    >
      <p className="text-base text-foreground">The dictionary didn't load</p>
      <p className="text-sm text-muted-foreground">
        Check your connection and try again.
      </p>
      <Button onClick={onRetry} className="mt-3">
        Try again
      </Button>
    </div>
  );
}
