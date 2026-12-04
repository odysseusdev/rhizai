import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { SCHEMA_VERSION } from "../../src/lib/schema";
import { PIPELINE_VERSION } from "../version";
import {
  buildManifest,
  DataVersionError,
  renderManifest,
  resolveDataVersion,
} from "./manifest";

describe("manifest", () => {
  let scratchDir: string;

  beforeAll(async () => {
    scratchDir = await mkdtemp(join(tmpdir(), "rhizai-manifest-"));
  });

  afterAll(async () => {
    await rm(scratchDir, { recursive: true, force: true });
  });

  it("holds every field, and no build time", () => {
    const manifest = buildManifest("2026.10.30");
    expect(manifest).toEqual({
      dataVersion: "2026.10.30",
      pipelineVersion: PIPELINE_VERSION,
      schemaVersion: SCHEMA_VERSION,
      source: expect.stringContaining("kaikki.org"),
      licence: "CC BY-SA 4.0",
    });
    expect(Object.keys(manifest).join(",")).not.toMatch(/time|date|built/i);
  });

  it("renders with sorted keys and a trailing newline", () => {
    const text = renderManifest(buildManifest("2026.10.30"));
    expect(Object.keys(JSON.parse(text))).toEqual([
      "dataVersion",
      "licence",
      "pipelineVersion",
      "schemaVersion",
      "source",
    ]);
    expect(text.endsWith("\n")).toBe(true);
  });

  it("takes the data version from the sidecar", async () => {
    const sidecar = join(scratchDir, "meta.json");
    await writeFile(sidecar, JSON.stringify({ dataVersion: "2026.10.30" }));
    await expect(resolveDataVersion(undefined, sidecar)).resolves.toBe(
      "2026.10.30",
    );
  });

  it("lets the flag override the sidecar", async () => {
    const sidecar = join(scratchDir, "meta2.json");
    await writeFile(sidecar, JSON.stringify({ dataVersion: "2026.10.30" }));
    await expect(resolveDataVersion("2027.01.02", sidecar)).resolves.toBe(
      "2027.01.02",
    );
  });

  it("stops with a clear error when neither gives a date", async () => {
    const error = await resolveDataVersion(
      undefined,
      join(scratchDir, "missing.json"),
    ).catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(DataVersionError);
    expect((error as Error).message).toMatch(/--data-version/);
  });

  it("rejects a flag or sidecar that is not a calver", async () => {
    await expect(
      resolveDataVersion("30-10-2026", join(scratchDir, "x.json")),
    ).rejects.toThrow(/not a date/);
    const sidecar = join(scratchDir, "bad.json");
    await writeFile(sidecar, JSON.stringify({ dataVersion: "latest" }));
    await expect(resolveDataVersion(undefined, sidecar)).rejects.toThrow(
      /no valid dataVersion/,
    );
  });
});
