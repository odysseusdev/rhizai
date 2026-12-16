import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
} from "vitest";
import {
  dictionaryServer,
  failingFileHandler,
  fileHandler,
  requestCounts,
  resetRequestCounts,
} from "../test-utils/dictionary-server";
import { DictionaryWrapper } from "../test-utils/dictionary-wrapper";
import {
  type DictionaryState,
  useRequestDictionary,
  useRequiredDictionary,
} from "./dictionary-provider";

beforeAll(() => dictionaryServer.listen({ onUnhandledFrame: "error" }));
afterEach(() => dictionaryServer.resetHandlers());
afterAll(() => dictionaryServer.close());
beforeEach(() => resetRequestCounts());

/** a view that needs the dictionary and says where it is up to */
function Probe(): React.JSX.Element {
  const state = useRequiredDictionary();
  return (
    <div>
      <p>status: {state.status}</p>
      {state.status === "ready" && <p>lemmas: {state.data.lemmas.length}</p>}
      <button type="button" onClick={state.retry}>
        retry
      </button>
    </div>
  );
}

/** a pill-like control that only asks for the dictionary */
function Asker(): React.JSX.Element {
  const request = useRequestDictionary();
  return (
    <button type="button" onClick={request}>
      ask
    </button>
  );
}

/** every state `Recorder` has rendered with */
const seenStates: DictionaryState[] = [];

/**
 * records the state it gets on every render.
 * @returns the status
 */
function Recorder(): React.JSX.Element {
  const state: DictionaryState = useRequiredDictionary();
  seenStates.push(state);
  return <p>status: {state.status}</p>;
}

describe("dictionary provider", () => {
  it("fetches nothing until a view asks", async () => {
    render(
      <DictionaryWrapper>
        <Asker />
      </DictionaryWrapper>,
    );
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(Object.values(requestCounts)).toEqual([0, 0, 0, 0, 0]);
  });

  it("fetches every file once, on the first ask", async () => {
    const user = userEvent.setup();
    render(
      <DictionaryWrapper>
        <Asker />
        <Probe />
      </DictionaryWrapper>,
    );
    // Probe asks on mount, and the extra ask below must not fetch again
    await screen.findByText("status: ready");
    await user.click(screen.getByRole("button", { name: "ask" }));
    expect(screen.getByText("lemmas: 8")).toBeInTheDocument();
    expect(Object.values(requestCounts)).toEqual([1, 1, 1, 1, 1]);
  });

  it("shows loading before the files arrive", async () => {
    render(
      <DictionaryWrapper>
        <Probe />
      </DictionaryWrapper>,
    );
    expect(screen.getByText("status: loading")).toBeInTheDocument();
    // let the requests finish, so they are not counted against the next test after its reset
    await screen.findByText("status: ready");
  });

  it("reports an error when a file fails, then recovers on retry", async () => {
    const user = userEvent.setup();
    dictionaryServer.use(failingFileHandler("forms"));
    render(
      <DictionaryWrapper>
        <Probe />
      </DictionaryWrapper>,
    );
    await screen.findByText("status: error");

    dictionaryServer.use(fileHandler("forms"));
    await user.click(screen.getByRole("button", { name: "retry" }));
    await screen.findByText("status: ready");
    // only the failed file was fetched again
    expect(requestCounts.lemmas).toBe(1);
    expect(requestCounts.forms).toBe(2);
  });

  it("keeps the same state between renders until something changes", async () => {
    seenStates.length = 0;
    const { rerender } = render(
      <DictionaryWrapper>
        <Recorder />
      </DictionaryWrapper>,
    );
    await screen.findByText("status: ready");
    const ready: DictionaryState | undefined = seenStates.at(-1);
    rerender(
      <DictionaryWrapper>
        <Recorder />
      </DictionaryWrapper>,
    );
    expect(seenStates.length).toBeGreaterThan(1);
    expect(seenStates.at(-1)).toBe(ready);
  });

  it("treats a file with the wrong shape as a failed load and uses none of it", async () => {
    dictionaryServer.use(fileHandler("lemmas", [{ nope: true }]));
    render(
      <DictionaryWrapper>
        <Probe />
      </DictionaryWrapper>,
    );
    await screen.findByText("status: error");
    await waitFor(() =>
      expect(screen.queryByText(/lemmas:/)).not.toBeInTheDocument(),
    );
  });
});
