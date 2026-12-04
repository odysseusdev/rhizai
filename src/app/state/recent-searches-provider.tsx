import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  addRecentSearch,
  parseRecentSearches,
  RECENT_SEARCHES_STORAGE_KEY,
  serialiseRecentSearches,
} from "./recent-searches";
import { readStoredValue, writeStoredValue } from "./safe-storage";

type RecentSearchesContextValue = {
  /** the recent searches, newest first */
  recents: readonly string[];
  /** adds a search that led to an opened entry */
  recordSearch: (text: string) => void;
  /** forgets every recent search, here and in storage, and announces it to screen readers */
  clearRecents: () => void;
};

const RecentSearchesContext = createContext<RecentSearchesContextValue | null>(
  null,
);

type RecentSearchesProviderProps = {
  children: ReactNode;
};

/**
 * holds the recent searches and remembers them on this device. if storage is blocked the list still works until the page is closed.
 * it also holds the polite status that says the list was cleared.
 * @param props the provider props
 * @param props.children the app
 * @returns the provider element
 */
export function RecentSearchesProvider({
  children,
}: RecentSearchesProviderProps): React.JSX.Element {
  const [recents, setRecents] = useState<readonly string[]>(() =>
    parseRecentSearches(readStoredValue(RECENT_SEARCHES_STORAGE_KEY)),
  );
  // the latest list, so two searches recorded in the same render do not overwrite each other
  const latest = useRef<readonly string[]>(recents);
  // said by a live region that stays in the page, since the list it is about goes away when it is cleared
  const [announcement, setAnnouncement] = useState<string>("");
  const announcementTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  useEffect(() => () => clearTimeout(announcementTimer.current), []);

  /**
   * saves a new list in state and storage.
   * @param next the new list
   */
  const commit = useCallback((next: readonly string[]): void => {
    latest.current = next;
    setRecents(next);
    writeStoredValue(
      RECENT_SEARCHES_STORAGE_KEY,
      serialiseRecentSearches(next),
    );
  }, []);

  const recordSearch = useCallback(
    (text: string): void => {
      const next: readonly string[] = addRecentSearch(latest.current, text);
      // nothing to add, or already first and unchanged: skip the write and the re-render
      if (
        next !== latest.current &&
        next.join("\n") !== latest.current.join("\n")
      ) {
        commit(next);
      }
    },
    [commit],
  );

  const clearRecents = useCallback((): void => {
    commit([]);
    setAnnouncement("Recent searches cleared");
    // emptied again after a moment, so clearing a second time puts the same words in again and is announced again
    clearTimeout(announcementTimer.current);
    announcementTimer.current = setTimeout(() => setAnnouncement(""), 3000);
  }, [commit]);

  return (
    <RecentSearchesContext value={{ recents, recordSearch, clearRecents }}>
      {children}
      {/* aria-live and not role="status": the page already has status regions (the reading mode, results count) that tests and people look up by role */}
      <span aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </RecentSearchesContext>
  );
}

/**
 * reads the recent searches and the functions that change them.
 * @returns the list, `recordSearch` and `clearRecents`
 * @throws when used outside a RecentSearchesProvider
 */
export function useRecentSearches(): RecentSearchesContextValue {
  const value: RecentSearchesContextValue | null = useContext(
    RecentSearchesContext,
  );
  if (value === null) {
    throw new Error(
      "useRecentSearches must be used inside a RecentSearchesProvider",
    );
  }
  return value;
}
