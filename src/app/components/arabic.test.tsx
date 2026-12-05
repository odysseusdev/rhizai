import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, test } from "vitest";
import { READING_MODE_STORAGE_KEY } from "@/state/reading-mode";
import { ReadingModeProvider } from "@/state/reading-mode-provider";
import { TransliterationStyleProvider } from "@/state/transliteration-style-provider";
import { ARABIC_SIZE_CLASSES, Arabic, type ArabicSize } from "./arabic";
import { Transliteration } from "./transliteration";

/** each arabic size utility's size in px at the standard setting (tailwind's text sizes, 1rem is 16px), for checking the floors. a larger setting only scales up. */
const TAILWIND_TEXT_PX: Record<string, number> = {
  "arabic-inline": 20,
  "arabic-ui": 24,
  "arabic-row": 30,
  "arabic-hero": 60,
};

const VOWELLED = "كَاتِب";

/**
 * renders a word and its transliteration under the reading mode.
 * @param storedMode the mode in storage, if any
 * @returns the render result
 */
function renderWord(storedMode?: string): ReturnType<typeof render> {
  if (storedMode !== undefined) {
    window.localStorage.setItem(READING_MODE_STORAGE_KEY, storedMode);
  }
  return render(
    <ReadingModeProvider>
      <TransliterationStyleProvider>
        <Arabic size="row">{VOWELLED}</Arabic>
        <Transliteration>kātib</Transliteration>
      </TransliterationStyleProvider>
    </ReadingModeProvider>,
  );
}

describe("Arabic and Transliteration", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  test("full shows harakat and transliteration", () => {
    renderWord("full");
    expect(screen.getByText(VOWELLED)).toBeInTheDocument();
    expect(screen.getByText("kātib")).toBeInTheDocument();
  });

  test("vowels shows harakat and hides transliteration", () => {
    renderWord("vowels");
    expect(screen.getByText(VOWELLED)).toBeInTheDocument();
    expect(screen.queryByText("kātib")).toBeNull();
  });

  test("bare strips harakat and hides transliteration", () => {
    renderWord("bare");
    expect(screen.getByText("كاتب")).toBeInTheDocument();
    expect(screen.queryByText(VOWELLED)).toBeNull();
    expect(screen.queryByText("kātib")).toBeNull();
  });

  test("shows arabic with no harakat as it is in every mode", () => {
    window.localStorage.setItem(READING_MODE_STORAGE_KEY, "full");
    render(
      <ReadingModeProvider>
        <TransliterationStyleProvider>
          <Arabic size="ui">كتاب</Arabic>
        </TransliterationStyleProvider>
      </ReadingModeProvider>,
    );
    expect(screen.getByText("كتاب")).toBeInTheDocument();
  });

  test("marks the text as right-to-left arabic", () => {
    renderWord();
    const word: HTMLElement = screen.getByText(VOWELLED);
    expect(word).toHaveAttribute("lang", "ar");
    expect(word).toHaveAttribute("dir", "rtl");
  });

  test("every size is at or above its floor", () => {
    const sizes = Object.keys(ARABIC_SIZE_CLASSES) as ArabicSize[]; // Object.keys loses the key type
    for (const size of sizes) {
      const pixels: number | undefined =
        TAILWIND_TEXT_PX[ARABIC_SIZE_CLASSES[size]];
      expect(pixels, `${size} maps to a known size`).toBeDefined();
      expect(pixels ?? 0).toBeGreaterThanOrEqual(size === "inline" ? 19 : 22);
    }
  });
});

describe("Arabic marks class", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  test("text that shows harakat is marked, so amiri gives it a taller line", () => {
    renderWord("full");
    expect(screen.getByText(VOWELLED)).toHaveClass("arabic-marked");
  });

  test("the bare mode and text with no harakat are not marked", () => {
    renderWord("bare");
    expect(screen.getByText("كاتب")).not.toHaveClass("arabic-marked");
    window.localStorage.setItem(READING_MODE_STORAGE_KEY, "full");
    render(
      <ReadingModeProvider>
        <TransliterationStyleProvider>
          <Arabic size="row">كتب</Arabic>
        </TransliterationStyleProvider>
      </ReadingModeProvider>,
    );
    expect(screen.getByText("كتب")).not.toHaveClass("arabic-marked");
  });
});
