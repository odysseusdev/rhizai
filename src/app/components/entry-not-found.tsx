import { useRef } from "react";
import { Link } from "react-router";
import { buttonVariants } from "@/components/ui/button";
import { useEntryFocus } from "@/state/use-entry-focus";

/**
 * shown inside the frame when an address names a word, root or pattern that is not in the dictionary.
 * ids can point somewhere else after the data is refreshed, so it says that rather than blaming the user.
 * @returns the message
 */
export function EntryNotFound(): React.JSX.Element {
  const heading = useRef<HTMLHeadingElement>(null);
  useEntryFocus({ heading, entryKey: "entry-not-found" });
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
      <title>Entry not found · rhizai</title>
      <h1
        ref={heading}
        tabIndex={-1}
        className="text-base font-semibold text-foreground outline-none"
      >
        We couldn't find that entry
      </h1>
      <p className="text-sm text-muted-foreground">
        It may have moved when the dictionary was updated.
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
