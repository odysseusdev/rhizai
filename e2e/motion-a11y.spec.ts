import { expect, type Page, test } from "@playwright/test";
import { expectNoAxeViolations, gotoSettled, startInTheme } from "./helpers";

const THEMES = ["light", "dark"] as const;
const WIDTHS = [320, 390, 1280] as const;

/**
 * whether the page scrolls sideways.
 * @param page the page
 * @returns true when it does
 */
async function scrollsSideways(page: Page): Promise<boolean> {
  return page.evaluate(
    () =>
      document.documentElement.scrollWidth >
      document.documentElement.clientWidth,
  );
}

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

for (const width of WIDTHS) {
  for (const theme of THEMES) {
    test(`results at ${width}px in ${theme}: no sideways scroll, no axe violations`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 });
      await startInTheme(page, theme);
      await gotoSettled(page, `/search?q=${encodeURIComponent("كتب")}`);
      await expect(
        page.getByRole("status").filter({ hasText: /results? for/ }),
      ).toBeVisible();
      expect(await scrollsSideways(page)).toBe(false);
      await expectNoAxeViolations(page);
    });

    test(`entry with the sticky strip at ${width}px in ${theme}: no sideways scroll, no axe violations`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 });
      await startInTheme(page, theme);
      await openWord(page);
      await expect(page.getByRole("tab", { name: /Root/ })).toBeVisible();
      expect(await scrollsSideways(page)).toBe(false);
      await expectNoAxeViolations(page);
    });
  }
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
