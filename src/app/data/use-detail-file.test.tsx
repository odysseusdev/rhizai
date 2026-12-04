import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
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
  detailFileHandler,
  detailRequestCounts,
  dictionaryServer,
  failingDetailFileHandler,
  resetRequestCounts,
} from "../test-utils/dictionary-server";
import { DictionaryProviders } from "../test-utils/dictionary-wrapper";
import { useDetailFile } from "./use-detail-file";

beforeAll(() => dictionaryServer.listen({ onUnhandledFrame: "error" }));
afterEach(() => dictionaryServer.resetHandlers());
afterAll(() => dictionaryServer.close());
beforeEach(() => resetRequestCounts());

/** reads the etymology file once a button turns it on, and says where it is up to */
function Probe(): React.JSX.Element {
  const [enabled, setEnabled] = useState<boolean>(false);
  const file = useDetailFile("etymology", enabled);
  return (
    <div>
      <p>status: {file.status}</p>
      {file.status === "ready" && (
        <p>words with an etymology: {Object.keys(file.data).length}</p>
      )}
      <button type="button" onClick={() => setEnabled(true)}>
        open
      </button>
      <button type="button" onClick={file.retry}>
        retry
      </button>
    </div>
  );
}

/** two readers of the same file, to show the second does not fetch again */
function TwoReaders(): React.JSX.Element {
  const [showSecond, setShowSecond] = useState<boolean>(false);
  return (
    <div>
      <Probe />
      {showSecond && <Probe />}
      <button type="button" onClick={() => setShowSecond(true)}>
        show second
      </button>
    </div>
  );
}

describe("useDetailFile", () => {
  it("requests nothing until it is enabled", async () => {
    render(
      <DictionaryProviders>
        <Probe />
      </DictionaryProviders>,
    );
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(Object.values(detailRequestCounts)).toEqual([0, 0, 0]);
    expect(screen.getByText("status: loading")).toBeInTheDocument();
  });

  it("fetches only that file when enabled, and checks it", async () => {
    const user = userEvent.setup();
    render(
      <DictionaryProviders>
        <Probe />
      </DictionaryProviders>,
    );
    await user.click(screen.getByRole("button", { name: "open" }));
    await screen.findByText("status: ready");
    expect(screen.getByText("words with an etymology: 2")).toBeInTheDocument();
    expect(detailRequestCounts).toEqual({
      moreMeanings: 0,
      etymology: 1,
      wordForms: 0,
    });
  });

  it("is reused by a second reader with no new request", async () => {
    const user = userEvent.setup();
    render(
      <DictionaryProviders>
        <TwoReaders />
      </DictionaryProviders>,
    );
    await user.click(screen.getByRole("button", { name: "open" }));
    await screen.findByText("status: ready");
    await user.click(screen.getByRole("button", { name: "show second" }));
    await user.click(
      screen.getAllByRole("button", { name: "open" })[1] as HTMLElement,
    );
    expect(await screen.findAllByText("status: ready")).toHaveLength(2);
    expect(detailRequestCounts.etymology).toBe(1);
  });

  it("reports an error when the request fails, then recovers on retry", async () => {
    const user = userEvent.setup();
    dictionaryServer.use(failingDetailFileHandler("etymology"));
    render(
      <DictionaryProviders>
        <Probe />
      </DictionaryProviders>,
    );
    await user.click(screen.getByRole("button", { name: "open" }));
    await screen.findByText("status: error");

    dictionaryServer.use(detailFileHandler("etymology"));
    await user.click(screen.getByRole("button", { name: "retry" }));
    await screen.findByText("status: ready");
    expect(detailRequestCounts.etymology).toBe(2);
    expect(detailRequestCounts.wordForms).toBe(0);
  });

  it("treats a file with the wrong shape as a failed load", async () => {
    const user = userEvent.setup();
    dictionaryServer.use(detailFileHandler("etymology", { "0": 5 }));
    render(
      <DictionaryProviders>
        <Probe />
      </DictionaryProviders>,
    );
    await user.click(screen.getByRole("button", { name: "open" }));
    await screen.findByText("status: error");
    expect(screen.queryByText(/words with an etymology/)).toBeNull();
  });
});
