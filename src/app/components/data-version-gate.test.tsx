import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { SCHEMA_VERSION } from "../../lib/schema";
import { DataVersionGate } from "./data-version-gate";

describe("DataVersionGate", () => {
  test("shows the app when the schema version matches", () => {
    render(
      <DataVersionGate manifest={{ schemaVersion: SCHEMA_VERSION }}>
        <p>the app</p>
      </DataVersionGate>,
    );
    expect(screen.getByText("the app")).toBeInTheDocument();
    expect(screen.queryByRole("heading")).toBeNull();
  });

  test("shows a full-screen message with what to do, and no app, when it differs", () => {
    render(
      <DataVersionGate manifest={{ schemaVersion: SCHEMA_VERSION + 1 }}>
        <p>the app</p>
      </DataVersionGate>,
    );
    expect(screen.queryByText("the app")).toBeNull();
    expect(screen.getByRole("main")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        name: "This version of rhizai can't read the dictionary data",
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reload" })).toBeInTheDocument();
    // no raw errors or version numbers for the user
    expect(document.body).not.toHaveTextContent(/Error|undefined|\bat \w+/);
    expect(document.body).not.toHaveTextContent(String(SCHEMA_VERSION + 1));
  });
});
