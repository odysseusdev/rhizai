/**
 * reads a value from local storage without ever throwing.
 * @param key the storage key
 * @returns the stored text, or null when nothing is stored or storage is unavailable
 */
export function readStoredValue(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    // storage can be blocked (private modes, strict settings). the app carries on without it.
    return null;
  }
}

/**
 * writes a value to local storage without ever throwing.
 * @param key the storage key
 * @param value the text to store
 * @returns nothing. a failed write is dropped, the choice then lasts for the session only
 */
export function writeStoredValue(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // see readStoredValue
  }
}
