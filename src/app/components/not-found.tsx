import { useRef } from "react";
import { Link } from "react-router";
import { buttonVariants } from "@/components/ui/button";
import { useEntryFocus } from "@/state/use-entry-focus";

/** the words for each kind of missing thing */
const NOT_FOUND_COPY = {
  // ids can point somewhere else after the data is refreshed, so it says that rather than blaming the user
  entry: {
    title: "Entry not found",
    heading: "We couldn't find that entry",
    body: "It may have moved when the dictionary was updated.",
  },
  page: {
    title: "Page not found",
    heading: "Page not found",
    body: "There's nothing at this address.",
  },
} as const;

type NotFoundProps = {
  /** an entry is a word, root or pattern address with an id that is not in the dictionary. a page is any other unknown address. */
  kind: keyof typeof NOT_FOUND_COPY;
};

/**
 * shown inside the frame when an address leads nowhere, with a link back to the start. its heading takes focus when a link
 * leads here, as an opened entry's does.
 * @param props the message props
 * @param props.kind whether a missing entry or an unknown page
 * @returns the message
 */
export function NotFound({ kind }: NotFoundProps): React.JSX.Element {
  const copy = NOT_FOUND_COPY[kind];
  const heading = useRef<HTMLHeadingElement>(null);
  useEntryFocus({ heading, entryKey: `not-found:${kind}` });
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
      <title>{`${copy.title} · rhizai`}</title>
      <h1
        ref={heading}
        tabIndex={-1}
        className="text-base font-semibold text-foreground outline-none"
      >
        {copy.heading}
      </h1>
      <p className="text-sm text-muted-foreground">{copy.body}</p>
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
