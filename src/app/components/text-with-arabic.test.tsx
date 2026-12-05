import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, test } from "vitest";
import { FIXTURE_DICTIONARY } from "../../lib/search/fixture-dictionary";
import { ReadingModeProvider } from "../state/reading-mode-provider";
import { TextWithArabic } from "./text-with-arabic";

/**
 * renders a sentence that names the verb كَتَبَ, with or without links.
 * @param withLinks whether the dictionary is ready and links are on
 * @returns the render result
 */
function renderSentence(withLinks: boolean): ReturnType<typeof render> {
  return render(
    <MemoryRouter>
      <ReadingModeProvider>
        <TextWithArabic
          links={
            withLinks ? { data: FIXTURE_DICTIONARY, fromLemmaId: 3 } : undefined
          }
        >
          From the verb كَتَبَ (kataba).
        </TextWithArabic>
      </ReadingModeProvider>
    </MemoryRouter>,
  );
}

describe("TextWithArabic links", () => {
  test("nothing links before the dictionary is ready", () => {
    renderSentence(false);
    expect(screen.getByText("كَتَبَ")).toBeInTheDocument();
    expect(screen.queryByRole("link")).toBeNull();
  });

  test("a word the dictionary has becomes a real link to it", () => {
    renderSentence(true);
    expect(screen.getByRole("link", { name: "كَتَبَ" })).toHaveAttribute(
      "href",
      "/word/0",
    );
  });
});
