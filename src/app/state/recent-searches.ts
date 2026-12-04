import * as z from "zod/mini";
import { normalise } from "../../lib/arabic/normalise";

/** local storage key for the recent searches */
export const RECENT_SEARCHES_STORAGE_KEY = "rhizai-recent-searches";

/** how many recent searches are kept */
export const MAX_RECENT_SEARCHES = 8;

/** the longest search that is kept. a longer one is a pasted paragraph, not a lookup, and would fill a row. */
export const MAX_RECENT_SEARCH_LENGTH = 100;

/** what is stored: a list of the text people searched */
const storedSchema = z.array(z.string());

/**
 * the key two searches are compared by, so كَتَبَ and كتب, or Writer and writer, count as the same search.
 * @param text what was searched
 * @returns the text without surrounding spaces, in lower case, with Arabic normalised
 */
function searchKey(text: string): string {
  return normalise(text.trim().toLowerCase());
}

/**
 * adds a search to the front of the list. the same search again (ignoring case, harakat and surrounding spaces) moves to the
 * front and is not repeated, empty or over-long text adds nothing, and only the newest few are kept. the text is kept as typed, trimmed.
 * @param recents the current list, newest first
 * @param text what was searched
 * @returns the new list, newest first. the same list when there is nothing to add
 */
export function addRecentSearch(
  recents: readonly string[],
  text: string,
): readonly string[] {
  const trimmed: string = text.trim();
  if (trimmed === "" || trimmed.length > MAX_RECENT_SEARCH_LENGTH) {
    return recents;
  }
  const key: string = searchKey(trimmed);
  return [
    trimmed,
    ...recents.filter((recent) => searchKey(recent) !== key),
  ].slice(0, MAX_RECENT_SEARCHES);
}

/**
 * reads the stored list. anything that is not a list of text counts as no list, and a list with blanks, repeats or too many
 * entries is tidied, so a hand-edited or old value never breaks the app.
 * @param stored the text from storage, or null
 * @returns the list, newest first
 */
export function parseRecentSearches(stored: string | null): readonly string[] {
  if (stored === null) {
    return [];
  }
  let json: unknown;
  try {
    json = JSON.parse(stored);
  } catch {
    // not json at all, which is the same as nothing stored
    return [];
  }
  const result = storedSchema.safeParse(json);
  if (!result.success) {
    return [];
  }
  // adding oldest first rebuilds the list the same way it was made, newest first, with blanks and repeats dropped
  return [...result.data]
    .reverse()
    .reduce<readonly string[]>(addRecentSearch, []);
}

/**
 * turns the list into the text to store.
 * @param recents the list
 * @returns json text
 */
export function serialiseRecentSearches(recents: readonly string[]): string {
  return JSON.stringify(recents);
}
