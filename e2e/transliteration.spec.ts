import { expect, type Page, test } from "@playwright/test";
import { expectNoAxeViolations, gotoSettled, startInTheme } from "./helpers";

const STYLE_KEY = "rhizai-transliteration-style";

/**
 * saves the simple style for the next page loads, the way a choice in settings would.
 * @param page the page
 */
async function startSimple(page: Page): Promise<void> {
  await page.addInitScript(
    ([key, value]) => window.localStorage.setItem(key, value),
    [STYLE_KEY, "simple"] as const,
  );
}

/**
 * opens the word for "book" from a search.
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
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
}

for (const theme of ["light", "dark"] as const) {
  test(`has no axe violations in the ${theme} theme with simple on`, async ({
    page,
  }) => {
    await startInTheme(page, theme);
    await startSimple(page);
    await openBook(page);
    await expectNoAxeViolations(page);
  });
}
