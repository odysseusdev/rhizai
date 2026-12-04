import { act, render, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { RECENT_SEARCHES_STORAGE_KEY } from "./recent-searches";
import {
  RecentSearchesProvider,
  useRecentSearches,
} from "./recent-searches-provider";

/**
 * wraps a hook in the provider.
 * @param props the wrapper props
 * @param props.children what to wrap
 * @returns the provider element
 */
function Wrapper({ children }: { children: ReactNode }): React.JSX.Element {
  return <RecentSearchesProvider>{children}</RecentSearchesProvider>;
}

describe("RecentSearchesProvider", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  test("starts empty and keeps what is recorded, newest first", () => {
    const { result } = renderHook(() => useRecentSearches(), {
      wrapper: Wrapper,
    });
    expect(result.current.recents).toEqual([]);
    act(() => result.current.recordSearch("كتب"));
    act(() => result.current.recordSearch("writer"));
    expect(result.current.recents).toEqual(["writer", "كتب"]);
  });

  test("two searches recorded in one go both stay", () => {
    const { result } = renderHook(() => useRecentSearches(), {
      wrapper: Wrapper,
    });
    act(() => {
      result.current.recordSearch("a");
      result.current.recordSearch("b");
    });
    expect(result.current.recents).toEqual(["b", "a"]);
  });

  test("remembers the list across a remount, as a reload would", () => {
    const first = renderHook(() => useRecentSearches(), { wrapper: Wrapper });
    act(() => first.result.current.recordSearch("كتب"));
    first.unmount();
    const second = renderHook(() => useRecentSearches(), { wrapper: Wrapper });
    expect(second.result.current.recents).toEqual(["كتب"]);
  });

  test("recording what is already first changes nothing and writes nothing", () => {
    const { result } = renderHook(() => useRecentSearches(), {
      wrapper: Wrapper,
    });
    act(() => result.current.recordSearch("كتب"));
    const setItem = vi.spyOn(Storage.prototype, "setItem");
    act(() => result.current.recordSearch("كتب"));
    expect(setItem).not.toHaveBeenCalled();
  });

  test("clearing empties the list and the stored copy", () => {
    const { result } = renderHook(() => useRecentSearches(), {
      wrapper: Wrapper,
    });
    act(() => result.current.recordSearch("كتب"));
    act(() => result.current.clearRecents());
    expect(result.current.recents).toEqual([]);
    expect(window.localStorage.getItem(RECENT_SEARCHES_STORAGE_KEY)).toBe("[]");
  });

  test("the cleared message goes after a moment, so a second clear is announced again", () => {
    vi.useFakeTimers();
    try {
      const { container } = render(
        <RecentSearchesProvider>
          <Clearer />
        </RecentSearchesProvider>,
      );
      const region = (): string =>
        container.ownerDocument.querySelector("[aria-live=polite]")
          ?.textContent ?? "";
      const button = container.querySelector("button");
      act(() => button?.click());
      expect(region()).toBe("Recent searches cleared");
      act(() => {
        vi.advanceTimersByTime(3100);
      });
      expect(region()).toBe("");
      act(() => button?.click());
      expect(region()).toBe("Recent searches cleared");
    } finally {
      vi.useRealTimers();
    }
  });

  test("a corrupt stored value is an empty list", () => {
    window.localStorage.setItem(RECENT_SEARCHES_STORAGE_KEY, "{oops");
    const { result } = renderHook(() => useRecentSearches(), {
      wrapper: Wrapper,
    });
    expect(result.current.recents).toEqual([]);
  });

  test("with storage blocked it works for the session and never throws", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    const { result } = renderHook(() => useRecentSearches(), {
      wrapper: Wrapper,
    });
    act(() => result.current.recordSearch("كتب"));
    expect(result.current.recents).toEqual(["كتب"]);
  });

  test("using it outside the provider says what is missing", () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(() => render(<Probe />)).toThrow(/RecentSearchesProvider/);
  });
});

/** @returns a button that clears the recent searches */
function Clearer(): React.JSX.Element {
  const { clearRecents } = useRecentSearches();
  return (
    <button type="button" onClick={clearRecents}>
      clear
    </button>
  );
}

/** @returns a component that uses the hook with no provider */
function Probe(): React.JSX.Element {
  useRecentSearches();
  return <p>never shown</p>;
}
