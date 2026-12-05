import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { TRANSLITERATION_STYLE_STORAGE_KEY } from "./transliteration-style";
import {
  TransliterationStyleProvider,
  useFormatTransliteration,
  useTransliterationStyle,
} from "./transliteration-style-provider";

/**
 * shows the style, formats a word, and has a button per style.
 * @returns the test element
 */
function Probe(): React.JSX.Element {
  const { style, setStyle } = useTransliterationStyle();
  const format = useFormatTransliteration();
  return (
    <div>
      <output aria-label="style">{style}</output>
      <output aria-label="word">{format("kātib")}</output>
      <button type="button" onClick={() => setStyle("simple")}>
        simple
      </button>
      <button type="button" onClick={() => setStyle("scholarly")}>
        scholarly
      </button>
    </div>
  );
}

/** @returns the probe inside the provider */
function renderProbe(): ReturnType<typeof render> {
  return render(
    <TransliterationStyleProvider>
      <Probe />
    </TransliterationStyleProvider>,
  );
}

beforeEach(() => window.localStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe("TransliterationStyleProvider", () => {
  test("starts scholarly and leaves the word as it is", () => {
    renderProbe();
    expect(screen.getByLabelText("style")).toHaveTextContent("scholarly");
    expect(screen.getByLabelText("word")).toHaveTextContent("kātib");
  });

  test("choosing simple changes the word and survives a reload", async () => {
    const user = userEvent.setup();
    const first = renderProbe();
    await user.click(screen.getByRole("button", { name: "simple" }));
    expect(screen.getByLabelText("word")).toHaveTextContent("kaatib");
    expect(window.localStorage.getItem(TRANSLITERATION_STYLE_STORAGE_KEY)).toBe(
      "simple",
    );
    first.unmount();
    renderProbe();
    expect(screen.getByLabelText("style")).toHaveTextContent("simple");
  });

  test("an unknown stored value falls back to scholarly", () => {
    window.localStorage.setItem(TRANSLITERATION_STYLE_STORAGE_KEY, "morse");
    renderProbe();
    expect(screen.getByLabelText("style")).toHaveTextContent("scholarly");
  });

  test("unavailable storage still works for the session", async () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    const user = userEvent.setup();
    renderProbe();
    expect(screen.getByLabelText("style")).toHaveTextContent("scholarly");
    await user.click(screen.getByRole("button", { name: "simple" }));
    expect(screen.getByLabelText("word")).toHaveTextContent("kaatib");
  });

  test("using the hook outside a provider says so", () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(() => render(<Probe />)).toThrow("TransliterationStyleProvider");
  });
});
