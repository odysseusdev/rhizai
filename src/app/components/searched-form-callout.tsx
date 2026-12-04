import { normalise } from "../../lib/arabic/normalise";
import type { DictionaryData } from "../../lib/schema";
import { findCliticSplitForLemma } from "../../lib/search/clitic-match";
import {
  type CliticSplit,
  describeCliticSplit,
} from "../../lib/search/clitics";
import { Arabic } from "./arabic";

type SearchedFormCalloutProps = {
  data: DictionaryData;
  lemmaId: number;
  /** what the user searched, from the address. may be empty. */
  searchText: string;
};

/**
 * says which form the user searched when they reached a word through an inflected form: "You searched كاتبون, the plural."
 * when the word was reached by taking particles or pronouns off the search, it says what was attached:
 * "You searched بالكتاب, the word with “in the” at the start." that only applies when the search matched no word or form as typed, like the search itself.
 * it shows nothing when there was no search, when the search was the word itself, or when the search was not a form of this word
 * (an english search, for example). with no label for the form it says it is a form of this word.
 * @param props the callout props
 * @param props.data the dictionary
 * @param props.lemmaId the word being shown
 * @param props.searchText what was searched
 * @returns the callout, or null
 */
export function SearchedFormCallout({
  data,
  lemmaId,
  searchText,
}: SearchedFormCalloutProps): React.JSX.Element | null {
  const searched: string = searchText.trim();
  const lemma = data.lemmas[lemmaId];
  if (searched === "" || lemma === undefined) {
    return null;
  }
  const key: string = normalise(searched);
  if (key === normalise(lemma.headword)) {
    return null;
  }
  const candidate = data.forms[key]?.find(([id]) => id === lemmaId);
  if (candidate === undefined) {
    const split: CliticSplit | undefined =
      data.forms[key] === undefined
        ? findCliticSplitForLemma(data, key, lemmaId)
        : undefined;
    if (split === undefined) {
      return null;
    }
    return (
      <p className="mx-4 rounded-xl bg-secondary px-4 py-3 text-base text-secondary-foreground">
        You searched <Arabic size="inline">{searched}</Arabic>, the word{" "}
        {describeCliticSplit(split)}.
      </p>
    );
  }
  const label: string | undefined =
    candidate[1] === undefined ? undefined : data.labels[candidate[1]];
  return (
    <p className="mx-4 rounded-xl bg-secondary px-4 py-3 text-base text-secondary-foreground">
      You searched <Arabic size="inline">{searched}</Arabic>,{" "}
      {label === undefined ? "a form of this word" : `the ${label}`}.
    </p>
  );
}
