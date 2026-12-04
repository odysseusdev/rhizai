import { expect, test } from "@playwright/test";
import { expectNoAxeViolations, gotoSettled } from "./helpers";

const BOOK_QUERIES: [query: string, callout: string][] = [
  ["بالكتاب", "the word with “in the” at the start."],
  ["كتابها", "the word with “her” at the end."],
  [
    "وكتابهم",
    "the word with “and” at the start and “their or them” at the end.",
  ],
];

for (const [query, callout] of BOOK_QUERIES) {
  test(`${query} finds كِتَاب and says what was attached`, async ({ page }) => {
    await gotoSettled(page, `/search?q=${encodeURIComponent(query)}`);
    const words = page.getByRole("region", { name: /^Words/ });
    await expect(words.getByRole("link").first()).toBeVisible();
    // the search does not open an entry on its own: still on the results screen
    await expect(page).toHaveURL(/\/search\?/);

    await words.getByRole("link").filter({ hasText: /^book/ }).first().click();
    await expect(page).toHaveURL(/\/word\/\d+/);
    await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
    await expect(page.getByText(`You searched ${query}`)).toContainText(
      callout,
    );
    await expectNoAxeViolations(page);
  });
}

test("a word that starts with a particle letter is not taken apart", async ({
  page,
}) => {
  await gotoSettled(page, `/search?q=${encodeURIComponent("كتاب")}`);
  const words = page.getByRole("region", { name: /^Words/ });
  await expect(words.getByRole("link").first()).toBeVisible();
  await expect(
    words.getByRole("link").filter({ hasText: /repent/ }),
  ).toHaveCount(0);
});
