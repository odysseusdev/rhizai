import { FIXTURE_DICTIONARY } from "@lib/search/fixture-dictionary";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, test } from "vitest";
import { ReadingModeProvider } from "@/state/reading-mode-provider";
import { TextWithArabic } from "./text-with-arabic";

/**
 * renders a sentence that names the verb كَتَبَ.
 * @returns the render result
 */
function renderSentence(): ReturnType<typeof render> {
  return render(
    <MemoryRouter>
      <ReadingModeProvider>
        <TextWithArabic links={{ data: FIXTURE_DICTIONARY, fromLemmaId: 3 }}>
          From the verb كَتَبَ (kataba).
        </TextWithArabic>
      </ReadingModeProvider>
    </MemoryRouter>,
  );
}

describe("TextWithArabic links", () => {
  test("a word the dictionary has becomes a real link to it", () => {
    renderSentence();
    expect(screen.getByRole("link", { name: "كَتَبَ" })).toHaveAttribute(
      "href",
      "/word/0",
    );
  });
});
