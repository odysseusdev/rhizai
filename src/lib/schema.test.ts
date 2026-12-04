import { expect, it } from "vitest";
import { SCHEMA_VERSION } from "./schema";

it("SCHEMA_VERSION is an integer", () => {
  expect(Number.isInteger(SCHEMA_VERSION)).toBe(true);
});
