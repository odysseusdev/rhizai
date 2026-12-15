import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import indexHtml from "../../../index.html?raw";
import { ARABIC_FONT_SETTING, ARABIC_SIZE_SETTING } from "./arabic-display";
import {
  ArabicDisplayProvider,
  useArabicDisplay,
} from "./arabic-display-provider";
import { parseStoredSetting } from "./stored-setting";

/** @returns a consumer that shows both choices and has a button for each */
function Probe(): React.JSX.Element {
  const { font, size, setFont, setSize } = useArabicDisplay();
  return (
    <div>
      <output aria-label="font">{font}</output>
      <output aria-label="size">{size}</output>
      <button type="button" onClick={() => setFont("amiri")}>
        amiri
      </button>
      <button type="button" onClick={() => setSize("larger")}>
        larger
      </button>
    </div>
  );
}

/** @returns the probe in the provider */
function renderProbe(): ReturnType<typeof render> {
  return render(
    <ArabicDisplayProvider>
      <Probe />
    </ArabicDisplayProvider>,
  );
}

describe("ArabicDisplayProvider", () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.removeAttribute("data-arabic-font");
    document.documentElement.removeAttribute("data-arabic-size");
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  test("starts on noto and standard, and says so on the page", () => {
    renderProbe();
    expect(screen.getByLabelText("font")).toHaveTextContent("noto");
    expect(screen.getByLabelText("size")).toHaveTextContent("standard");
    expect(document.documentElement).toHaveAttribute(
      "data-arabic-font",
      "noto",
    );
    expect(document.documentElement).toHaveAttribute(
      "data-arabic-size",
      "standard",
    );
  });

  test("choosing a face and a size updates the page and is saved", async () => {
    const user = userEvent.setup();
    renderProbe();
    await user.click(screen.getByRole("button", { name: "amiri" }));
    await user.click(screen.getByRole("button", { name: "larger" }));
    expect(document.documentElement).toHaveAttribute(
      "data-arabic-font",
      "amiri",
    );
    expect(document.documentElement).toHaveAttribute(
      "data-arabic-size",
      "larger",
    );
    expect(window.localStorage.getItem(ARABIC_FONT_SETTING.key)).toBe("amiri");
    expect(window.localStorage.getItem(ARABIC_SIZE_SETTING.key)).toBe("larger");
  });

  test("starts from what is saved, and ignores values it does not know", () => {
    window.localStorage.setItem(ARABIC_FONT_SETTING.key, "amiri");
    window.localStorage.setItem(ARABIC_SIZE_SETTING.key, "gigantic");
    renderProbe();
    expect(screen.getByLabelText("font")).toHaveTextContent("amiri");
    expect(screen.getByLabelText("size")).toHaveTextContent("standard");
  });

  test("still works for the session when storage is blocked", async () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    const user = userEvent.setup();
    renderProbe();
    await user.click(screen.getByRole("button", { name: "amiri" }));
    expect(screen.getByLabelText("font")).toHaveTextContent("amiri");
  });

  test("useArabicDisplay outside a provider throws", () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(() => render(<Probe />)).toThrow(/ArabicDisplayProvider/);
  });
});

describe("before-paint script in index.html", () => {
  // the arabic script is the second inline script, after the theme one
  const scriptText: string =
    [...indexHtml.matchAll(/<script>([\s\S]*?)<\/script>/g)][1]?.[1] ?? "";

  /**
   * runs the script the way the browser would before first paint.
   * @param font the saved face, or null
   * @param size the saved size, or null
   */
  function runScript(font: string | null, size: string | null): void {
    window.localStorage.clear();
    if (font !== null) {
      window.localStorage.setItem(ARABIC_FONT_SETTING.key, font);
    }
    if (size !== null) {
      window.localStorage.setItem(ARABIC_SIZE_SETTING.key, size);
    }
    document.documentElement.removeAttribute("data-arabic-font");
    document.documentElement.removeAttribute("data-arabic-size");
    new Function(scriptText)();
  }

  test("uses the same keys and values as the provider", () => {
    expect(scriptText).toContain(`"${ARABIC_FONT_SETTING.key}"`);
    expect(scriptText).toContain(`"${ARABIC_SIZE_SETTING.key}"`);
    for (const font of ARABIC_FONT_SETTING.options) {
      expect(scriptText).toContain(`"${font}"`);
    }
    for (const size of ARABIC_SIZE_SETTING.options) {
      expect(scriptText).toContain(`"${size}"`);
    }
  });

  test("agrees with the provider's rules for every saved value", () => {
    for (const font of [...ARABIC_FONT_SETTING.options, "comic", null]) {
      for (const size of [...ARABIC_SIZE_SETTING.options, "huge", null]) {
        runScript(font, size);
        expect(document.documentElement.getAttribute("data-arabic-font")).toBe(
          parseStoredSetting(ARABIC_FONT_SETTING, font),
        );
        expect(document.documentElement.getAttribute("data-arabic-size")).toBe(
          parseStoredSetting(ARABIC_SIZE_SETTING, size),
        );
      }
    }
  });

  test("leaves the page alone when storage throws", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    document.documentElement.removeAttribute("data-arabic-font");
    new Function(scriptText)();
    expect(document.documentElement).not.toHaveAttribute("data-arabic-font");
  });
});
