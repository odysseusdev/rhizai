import { describe, expect, test } from "vitest";
import { adjacentView, navigationDirection } from "./navigation-direction";

describe("navigationDirection", () => {
  test("later in the strip is forward", () => {
    expect(navigationDirection("word", "root")).toBe("forward");
    expect(navigationDirection("word", "pattern")).toBe("forward");
    expect(navigationDirection("root", "pattern")).toBe("forward");
  });

  test("earlier in the strip is back", () => {
    expect(navigationDirection("pattern", "word")).toBe("back");
    expect(navigationDirection("root", "word")).toBe("back");
  });

  test("the same view has no direction", () => {
    expect(navigationDirection("root", "root")).toBeUndefined();
  });

  test("no view to come from has no direction", () => {
    expect(navigationDirection(undefined, "word")).toBeUndefined();
  });
});

describe("adjacentView", () => {
  test("finds the next and previous view", () => {
    const all = ["word", "root", "pattern"] as const;
    expect(adjacentView("word", "forward", all)).toBe("root");
    expect(adjacentView("root", "back", all)).toBe("word");
  });

  test("skips a missing segment", () => {
    expect(adjacentView("word", "forward", ["word", "pattern"])).toBe(
      "pattern",
    );
    expect(adjacentView("pattern", "back", ["word", "pattern"])).toBe("word");
  });

  test("has nothing past either end", () => {
    const all = ["word", "root", "pattern"] as const;
    expect(adjacentView("pattern", "forward", all)).toBeUndefined();
    expect(adjacentView("word", "back", all)).toBeUndefined();
  });

  test("has nothing when no later view applies", () => {
    expect(adjacentView("root", "forward", ["word", "root"])).toBeUndefined();
  });
});
