import { describe, expect, test } from "vitest";
import { pickedToggleValue } from "./picked-toggle-value";

const OPTIONS = ["light", "dark", "system"] as const;

describe("pickedToggleValue", () => {
  test("gives the option that was pressed", () => {
    expect(pickedToggleValue(["dark"], OPTIONS)).toBe("dark");
  });

  test("gives nothing when the picked item is pressed again and the group empties", () => {
    expect(pickedToggleValue([], OPTIONS)).toBeUndefined();
  });

  test("gives nothing for a value the group does not offer", () => {
    expect(pickedToggleValue(["purple"], OPTIONS)).toBeUndefined();
  });
});
