/**
 * finds the first index in a sorted list whose value is at or after the target.
 * @param sortedKeys strings in code-unit order
 * @param target the string to find the place for
 * @returns an index from 0 to the list length
 */
function lowerBound(sortedKeys: readonly string[], target: string): number {
  let low: number = 0;
  let high: number = sortedKeys.length;
  while (low < high) {
    const middle: number = (low + high) >>> 1;
    const key: string | undefined = sortedKeys[middle];
    if (key !== undefined && key < target) {
      low = middle + 1;
    } else {
      high = middle;
    }
  }
  return low;
}

/**
 * finds every key that starts with a prefix, in a list sorted in code-unit order, without scanning the whole list.
 * @param sortedKeys strings in code-unit order
 * @param prefix the leading text to match
 * @returns the start (included) and end (excluded) indexes of the matching keys
 */
export function findPrefixRange(
  sortedKeys: readonly string[],
  prefix: string,
): { start: number; end: number } {
  const start: number = lowerBound(sortedKeys, prefix);
  // every string that starts with the prefix sorts before the prefix plus the highest code unit
  const end: number = lowerBound(sortedKeys, `${prefix}\uFFFF`);
  return { start, end };
}

/**
 * checks that a list is in code-unit order.
 * @param keys the strings to check
 * @returns true when every key sorts strictly after the one before it
 */
export function isSortedStrictly(keys: readonly string[]): boolean {
  for (let index = 1; index < keys.length; index += 1) {
    const previous: string | undefined = keys[index - 1];
    const current: string | undefined = keys[index];
    if (
      previous === undefined ||
      current === undefined ||
      previous >= current
    ) {
      return false;
    }
  }
  return true;
}
