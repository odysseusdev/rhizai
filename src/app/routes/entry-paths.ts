/**
 * the address of a word.
 * @param lemmaId the word's id
 * @param searchText what the user searched, so the word can say which form they typed
 * @param tab on wide screens, which right-hand tab stays open
 * @returns the address
 */
export function wordPath(
  lemmaId: number,
  searchText = "",
  tab?: "root" | "pattern",
): string {
  return `/word/${lemmaId}${queryString(searchText, tab)}`;
}

/**
 * the address of a root.
 * @param rootId the root's id
 * @param searchText what the user searched
 * @param fromLemmaId the word the user came from, so its row can be highlighted and, on wide screens, it stays on the left
 * @returns the address
 */
export function rootPath(
  rootId: number,
  searchText = "",
  fromLemmaId?: number,
): string {
  return `/root/${rootId}${queryString(searchText, undefined, fromLemmaId)}`;
}

/**
 * the address of a pattern.
 * @param patternId the pattern's id
 * @param searchText what the user searched
 * @param fromLemmaId the word the user came from
 * @returns the address
 */
export function patternPath(
  patternId: number,
  searchText = "",
  fromLemmaId?: number,
): string {
  return `/pattern/${patternId}${queryString(searchText, undefined, fromLemmaId)}`;
}

/**
 * builds a query string from the parts that are set.
 * @param searchText the search text, or empty
 * @param tab the tab, or undefined
 * @param fromLemmaId the word the user came from, or undefined
 * @returns a string starting with `?`, or empty
 */
function queryString(
  searchText: string,
  tab?: "root" | "pattern",
  fromLemmaId?: number,
): string {
  const parameters: URLSearchParams = new URLSearchParams();
  if (searchText !== "") {
    parameters.set("q", searchText);
  }
  if (fromLemmaId !== undefined) {
    parameters.set("word", String(fromLemmaId));
  }
  if (tab !== undefined) {
    parameters.set("tab", tab);
  }
  const text: string = parameters.toString();
  return text === "" ? "" : `?${text}`;
}

/**
 * reads an id from an address segment. only plain whole numbers count, so `7x`, `-1` and `1.5` are not ids.
 * @param segment the text from the address, or undefined when it is missing
 * @returns the id, or undefined when the text is not one
 */
export function parseEntryId(segment: string | undefined): number | undefined {
  return segment !== undefined && /^\d+$/.test(segment)
    ? Number(segment)
    : undefined;
}
