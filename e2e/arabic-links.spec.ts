import { expect, type Page, test } from "@playwright/test";
import { expectNoAxeViolations, gotoSettled, startInTheme } from "./helpers";

/**
 * opens the word for "book" by searching for it.
 * @param page the page
 */
async function openBook(page: Page): Promise<void> {
  await gotoSettled(page, `/search?q=${encodeURIComponent("كتاب")}`);
  await page
    .getByRole("region", { name: /^Words/ })
    .getByRole("link")
    .filter({ hasText: /^book/ })
    .first()
    .click();
  await expect(page).toHaveURL(/\/word\/\d+/);
}

for (const [name, viewport] of [
  ["a phone", { width: 390, height: 844 }],
  ["a wide screen", { width: 1280, height: 800 }],
] as const) {
  test.describe(name, () => {
    test.use({ viewport });

    test("a note in the book links to the verb it names", async ({ page }) => {
      await openBook(page);
      const entry = page.getByRole("region", { name: "Entry" });
      const bookAddress: string = page.url();
      await entry.getByRole("link", { name: "كَتَبَ" }).first().click();
      await expect(page).toHaveURL(/\/word\/\d+/);
      expect(page.url()).not.toBe(bookAddress);
      await expect(page.getByText(/You searched/)).toHaveCount(0);
      // the opened word takes focus on its heading, and it is the verb the note named
      const heading = page.getByRole("heading", { level: 1 });
      await expect(heading).toBeFocused();
      await expect(heading).toContainText("كَتَبَ");
      // the root and pattern tabs belong to the new word, not the book
      await expect(
        page.getByRole("tab", { name: /Root|ك ت ب/ }).first(),
      ).toBeVisible();
    });

    for (const theme of ["light", "dark"] as const) {
      test(`has no axe violations in the ${theme} theme`, async ({ page }) => {
        await startInTheme(page, theme);
        await openBook(page);
        await expect(
          page
            .getByRole("region", { name: "Entry" })
            .getByRole("link", { name: "كَتَبَ" })
            .first(),
        ).toBeVisible();
        await expectNoAxeViolations(page);
      });
    }
  });
}
