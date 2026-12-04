import type { ReactNode } from "react";
import manifest from "../../../data/generated/manifest.json";
import { ExternalLink } from "./external-link";

type SourceLineProps = {
  /** the Wiktionary page the entry came from. without one the credit shows with no link. */
  pageTitle?: string;
  /** replaces the whole line, for entries that are not from Wiktionary */
  children?: ReactNode;
};

/**
 * the small line at the end of an entry crediting Wiktionary and the licence, linking to the exact page.
 * @param props the line props
 * @param props.pageTitle the Wiktionary page title
 * @param props.children replaces the credit when given
 * @returns the source line
 */
export function SourceLine({
  pageTitle,
  children,
}: SourceLineProps): React.JSX.Element {
  return (
    <p className="px-4 pt-6 pb-4 text-center text-sm text-muted-foreground">
      {children ?? (
        <>
          Source:{" "}
          {pageTitle === undefined ? (
            "Wiktionary"
          ) : (
            <ExternalLink
              href={`https://en.wiktionary.org/wiki/${encodeURIComponent(pageTitle)}`}
            >
              Wiktionary
            </ExternalLink>
          )}{" "}
          · {manifest.licence}
        </>
      )}
    </p>
  );
}
