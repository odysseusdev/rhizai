import { describe, expect, it } from "vitest";
import { checkSchemaVersion } from "./check-schema-version";

describe("checkSchemaVersion", () => {
  it("is ok when the versions match", () => {
    expect(checkSchemaVersion({ schemaVersion: 1 }, 1)).toEqual({ ok: true });
  });

  it("reports a newer dataset", () => {
    expect(checkSchemaVersion({ schemaVersion: 2 }, 1)).toEqual({
      ok: false,
      expected: 1,
      found: 2,
    });
  });

  it("reports an older dataset", () => {
    expect(checkSchemaVersion({ schemaVersion: 0 }, 1)).toEqual({
      ok: false,
      expected: 1,
      found: 0,
    });
  });
});
