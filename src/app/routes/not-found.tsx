import { useRef } from "react";
import { Link } from "react-router";
import { buttonVariants } from "@/components/ui/button";
import { useEntryFocus } from "@/state/use-entry-focus";

/**
 * shown inside the frame for any address the app has no screen for.
 * @returns the not-found content
 */
export function NotFound(): React.JSX.Element {
  const heading = useRef<HTMLHeadingElement>(null);
  useEntryFocus({ heading, entryKey: "not-found" });
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
      <title>Page not found · rhizai</title>
      <h1
        ref={heading}
        tabIndex={-1}
        className="text-base font-semibold text-foreground outline-none"
      >
        Page not found
      </h1>
      <p className="text-sm text-muted-foreground">
        There's nothing at this address.
      </p>
      <Link
        to="/"
        className={buttonVariants({
          variant: "link",
          className: "mt-2 text-base",
        })}
      >
        Back to the start
      </Link>
    </div>
  );
}
