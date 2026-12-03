import { describe, expect, it } from "vitest";
import { dateToCalver, isoDateToCalver, lastModifiedToCalver } from "./fetch";

describe("calver conversion", () => {
  it("turns an iso date into calver", () => {
    expect(isoDateToCalver("2026-10-30")).toBe("2026.10.30");
  });

  it("rejects a bad iso date", () => {
    expect(() => isoDateToCalver("30/10/2026")).toThrow("YYYY-MM-DD");
  });

  it("zero pads single digit months and days", () => {
    expect(dateToCalver(new Date("2026-03-05T12:00:00Z"))).toBe("2026.03.05");
  });

  it("reads the real Last-Modified header from kaikki", () => {
    expect(lastModifiedToCalver("Fri, 30 Oct 2026 23:38:50 GMT")).toBe(
      "2026.10.30",
    );
  });

  it("uses the utc day, not the local one", () => {
    expect(lastModifiedToCalver("Sat, 31 Oct 2026 00:30:00 GMT")).toBe(
      "2026.10.31",
    );
  });

  it("errors when the header is missing", () => {
    expect(() => lastModifiedToCalver(null)).toThrow("no Last-Modified");
  });

  it("errors when the header is not a date", () => {
    expect(() => lastModifiedToCalver("not a date")).toThrow(
      "could not read a date",
    );
  });
});
