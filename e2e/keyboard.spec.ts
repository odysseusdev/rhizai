import { expect, type Page, test } from "@playwright/test";
import { gotoSettled } from "./helpers";

/**
 * searches and opens the first word, which has a root.
 * @param page the page
 */
async function openWord(page: Page): Promise<void> {
  await gotoSettled(page, `/search?q=${encodeURIComponent("كاتبون")}`);
  await expect(
    page.getByRole("status").filter({ hasText: /results? for/ }),
  ).toBeVisible();
  await page
    .getByRole("region", { name: /^Words/ })
    .getByRole("link")
    .first()
    .click();
  await expect(page).toHaveURL(/\/word\/\d+/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
}

test.describe("keyboard", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("opening a result puts focus on the entry heading", async ({ page }) => {
    await gotoSettled(page, `/search?q=${encodeURIComponent("كاتبون")}`);
    const link = page
      .getByRole("region", { name: /^Words/ })
      .getByRole("link")
      .first();
    await link.focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/word\/\d+/);
    await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
  });

  test("the arrow keys move along the strip and Enter or Space opens a view", async ({
    page,
  }) => {
    await openWord(page);
    await page.getByRole("tab", { name: /Word/ }).focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("tab", { name: /Root/ })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/root\/\d+/);
    // the new view takes focus on its heading, so the page is announced
    await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
  });
});
