import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useRef } from "react";
import { MemoryRouter, Route, Routes, useNavigate } from "react-router";
import { afterEach, describe, expect, test, vi } from "vitest";
import { useEntryFocus } from "./use-entry-focus";

type EntryProps = {
  entryKey: string;
  skipFirstRun?: boolean;
};

/**
 * a heading that takes focus when its entry changes.
 * @param props the entry props
 * @param props.entryKey which entry it is
 * @param props.skipFirstRun skip the move when it first appears
 * @returns the heading
 */
function Entry({ entryKey, skipFirstRun }: EntryProps): React.JSX.Element {
  const heading = useRef<HTMLHeadingElement>(null);
  useEntryFocus({ heading, entryKey, skipFirstRun });
  return (
    <h1 ref={heading} tabIndex={-1}>
      {entryKey}
    </h1>
  );
}

/**
 * a button that goes to an address, and a field standing in for the search pill.
 * @returns the controls
 */
function Controls(): React.JSX.Element {
  const navigate = useNavigate();
  return (
    <>
      <input aria-label="Search" />
      <button type="button" onClick={() => navigate("/first")}>
        open first
      </button>
      <button type="button" onClick={() => navigate("/second")}>
        open second
      </button>
    </>
  );
}

/**
 * renders two entry addresses with the controls, starting on a start address.
 * @param start the address to begin on
 * @param skipFirstRun passed to the entry
 */
function renderApp(start: string, skipFirstRun = false): void {
  render(
    <MemoryRouter initialEntries={[start]}>
      <Controls />
      <Routes>
        <Route path="/start" element={<p>start</p>} />
        <Route
          path="/first"
          element={<Entry entryKey="first" skipFirstRun={skipFirstRun} />}
        />
        <Route
          path="/second"
          element={<Entry entryKey="second" skipFirstRun={skipFirstRun} />}
        />
      </Routes>
    </MemoryRouter>,
  );
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useEntryFocus", () => {
  test("leaves the first load of the page alone", () => {
    const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    renderApp("/first");
    expect(screen.getByRole("heading")).not.toHaveFocus();
    expect(scrollTo).not.toHaveBeenCalled();
  });

  test("focuses the heading and scrolls to the top when an entry opens", async () => {
    const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    renderApp("/start");
    await userEvent.click(screen.getByRole("button", { name: "open first" }));
    expect(await screen.findByRole("heading")).toHaveFocus();
    expect(scrollTo).toHaveBeenCalledWith(0, 0);
  });

  test("moves focus again when another entry opens", async () => {
    renderApp("/start");
    await userEvent.click(screen.getByRole("button", { name: "open first" }));
    expect(await screen.findByRole("heading", { name: "first" })).toHaveFocus();
    await userEvent.click(screen.getByRole("button", { name: "open second" }));
    expect(
      await screen.findByRole("heading", { name: "second" }),
    ).toHaveFocus();
  });

  test("does not take focus from the search field", async () => {
    renderApp("/start");
    const field: HTMLElement = screen.getByLabelText("Search");
    field.focus();
    // a script click does not move focus, so the field keeps it while the entry opens, as results changing while typing would
    await act(async () => {
      screen.getByRole("button", { name: "open first" }).click();
    });
    expect(await screen.findByRole("heading")).not.toHaveFocus();
    expect(field).toHaveFocus();
  });

  test("can skip the move when the heading first appears", async () => {
    renderApp("/start", true);
    await userEvent.click(screen.getByRole("button", { name: "open first" }));
    expect(await screen.findByRole("heading")).not.toHaveFocus();
  });
});
