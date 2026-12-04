import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { SETTLE_DELAY_MS, useSettledText } from "./use-settled-text";

describe("useSettledText", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  test("starts with the text it is given", () => {
    const { result } = renderHook(() => useSettledText("كتب"));
    expect(result.current).toBe("كتب");
  });

  test("holds the old text until typing pauses", () => {
    const { result, rerender } = renderHook(
      ({ text }) => useSettledText(text),
      { initialProps: { text: "wr" } },
    );
    rerender({ text: "wri" });
    act(() => vi.advanceTimersByTime(SETTLE_DELAY_MS - 1));
    expect(result.current).toBe("wr");
    act(() => vi.advanceTimersByTime(1));
    expect(result.current).toBe("wri");
  });

  test("restarts the wait on each key", () => {
    const { result, rerender } = renderHook(
      ({ text }) => useSettledText(text),
      { initialProps: { text: "w" } },
    );
    rerender({ text: "wr" });
    act(() => vi.advanceTimersByTime(SETTLE_DELAY_MS - 1));
    rerender({ text: "wri" });
    act(() => vi.advanceTimersByTime(SETTLE_DELAY_MS - 1));
    expect(result.current).toBe("w");
  });

  test("an emptied box applies straight away", () => {
    const { result, rerender } = renderHook(
      ({ text }) => useSettledText(text),
      { initialProps: { text: "wri" } },
    );
    rerender({ text: "" });
    expect(result.current).toBe("");
  });
});
