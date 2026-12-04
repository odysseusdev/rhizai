import { cn } from "cn";
import { normalise } from "../../lib/arabic/normalise";
import { Arabic } from "./arabic";
import { DetailFileRow } from "./detail-file-row";

type FormsRowProps = {
  /** the word whose forms to show */
  lemmaId: number;
  /** the word's part of speech code, which names the row */
  partOfSpeech: string;
  /** what the user searched, so the matching form can be marked. may be empty. */
  searchText: string;
};

/**
 * the row's name by part of speech: nouns and adjectives have plurals, verbs are conjugated, anything else just has forms.
 * @param partOfSpeech the code in the data
 * @returns the row name
 */
function formsRowTitle(partOfSpeech: string): string {
  if (partOfSpeech === "noun" || partOfSpeech === "adj") {
    return "Plurals and forms";
  }
  return partOfSpeech === "verb" ? "Conjugation" : "Forms";
}

/**
 * the forms row: each form in Arabic with its plain label. the form the user searched has the highlight colour and the words
 * "You searched this", so it never relies on colour alone.
 * @param props the row props
 * @param props.lemmaId the word's id
 * @param props.partOfSpeech the word's part of speech code
 * @param props.searchText what was searched
 * @returns the row element
 */
export function FormsRow({
  lemmaId,
  partOfSpeech,
  searchText,
}: FormsRowProps): React.JSX.Element {
  const searchedKey: string = normalise(searchText.trim());
  return (
    <DetailFileRow
      title={formsRowTitle(partOfSpeech)}
      fileName="wordForms"
      lemmaId={lemmaId}
    >
      {(forms) =>
        forms.length === 0 ? (
          <p className="text-base text-muted-foreground">
            No forms are listed for this word.
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {forms.map(([form, label]) => {
              const wasSearched: boolean =
                searchedKey !== "" && normalise(form) === searchedKey;
              return (
                <li
                  key={`${label}:${form}`}
                  className={cn(
                    "flex min-h-16 items-center justify-between gap-4 rounded-xl border border-border px-4 py-3",
                    wasSearched ? "bg-accent" : "bg-card",
                  )}
                >
                  <span className="flex flex-col">
                    <span className="text-base text-foreground">{label}</span>
                    {wasSearched && (
                      <span className="text-sm text-muted-foreground">
                        You searched this
                      </span>
                    )}
                  </span>
                  <Arabic size="row">{form}</Arabic>
                </li>
              );
            })}
          </ul>
        )
      }
    </DetailFileRow>
  );
}
