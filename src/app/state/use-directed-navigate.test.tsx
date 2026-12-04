import { renderHook } from "@testing-library/react";
import { addTransitionType } from "react";
import { afterEach, describe, expect, test, vi } from "vitest";
import {
  transitionTypeFor,
  useDirectedNavigate,
} from "./use-directed-navigate";

vi.mock("react", async (importOriginal) => ({
  ...(await importOriginal<typeof import("react")>()),
  addTransitionType: vi.fn(),
}));

/**
 * pretends the user does or does not want reduced motion.
 * @param reduce whether reduced motion is asked for
 */
function stubReducedMotion(reduce: boolean): void {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("reduce") ? reduce : false,
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }));
}

afterEach(() => {
  vi.mocked(addTransitionType).mockClear();
});

describe("transitionTypeFor", () => {
  test("names the direction", () => {
    expect(transitionTypeFor("forward", false)).toBe("nav-forward");
    expect(transitionTypeFor("back", false)).toBe("nav-back");
  });

  test("gives nothing without a direction or under reduced motion", () => {
    expect(transitionTypeFor(undefined, false)).toBeUndefined();
    expect(transitionTypeFor("forward", true)).toBeUndefined();
  });
});

describe("useDirectedNavigate", () => {
  test("tags the transition and still navigates", () => {
    stubReducedMotion(false);
    const go = vi.fn();
    const { result } = renderHook(() => useDirectedNavigate());
    result.current("forward", go);
    expect(addTransitionType).toHaveBeenCalledWith("nav-forward");
    expect(go).toHaveBeenCalledOnce();
  });

  test("adds no type under reduced motion, and still navigates", () => {
    stubReducedMotion(true);
    const go = vi.fn();
    const { result } = renderHook(() => useDirectedNavigate());
    result.current("back", go);
    expect(addTransitionType).not.toHaveBeenCalled();
    expect(go).toHaveBeenCalledOnce();
  });
});
