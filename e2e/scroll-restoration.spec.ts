import { expect, type Page, test } from "@playwright/test";
import { gotoSettled } from "./helpers";

const RESULTS = 'section[aria-label="Search results"]';

/**
 * searches and waits for the results to show.
 * @param page the page
 * @param text what to search
 */
async function search(page: Page, text: string): Promise<void> {
  await gotoSettled(page, `/search?q=${encodeURIComponent(text)}`);
  await expect(
    page.getByRole("status").filter({ hasText: /results? for/ }),
  ).toBeVisible();
}

/**
 * scrolls the results, in the window on narrow screens and in the pane on wide ones.
 * @param page the page
 * @param top how far
 * @returns how far it really scrolled
 */
async function scrollResults(page: Page, top: number): Promise<number> {
  return page.evaluate(
    async ([selector, target]) => {
      const pane = document.querySelector<HTMLElement>(selector as string);
      window.scrollTo(0, target as number);
      if (pane !== null) {
        pane.scrollTop = target as number;
      }
      await new Promise((resolve) => setTimeout(resolve, 100));
      return Math.max(window.scrollY, pane?.scrollTop ?? 0);
    },
    [RESULTS, top] as const,
  );
}

/**
 * how far the results are scrolled now.
 * @param page the page
 * @returns the larger of the window and the pane
 */
async function resultsScroll(page: Page): Promise<number> {
  return page.evaluate(
    (selector) =>
      Math.max(
        window.scrollY,
        document.querySelector<HTMLElement>(selector)?.scrollTop ?? 0,
      ),
    RESULTS,
  );
}

for (const [name, viewport] of [
  ["a phone", { width: 390, height: 844 }],
  ["a wide screen", { width: 1280, height: 600 }],
] as const) {
  test.describe(`results on ${name}`, () => {
    test.use({ viewport });

    test("going back with the browser puts the results where they were", async ({
      page,
    }) => {
      await search(page, "ب");
      const scrolled: number = await scrollResults(page, 400);
      expect(scrolled).toBeGreaterThan(100);
      await page
        .getByRole("region", { name: /^Words/ })
        .getByRole("link")
        .last()
        .click();
      await expect(page).toHaveURL(/\/(word|root|pattern)\//);
      await page.goBack();
      await expect(page).toHaveURL(/\/search/);
      await expect
        .poll(() => resultsScroll(page))
        .toBeGreaterThanOrEqual(scrolled - 2);
    });

    test("a reload starts at the top", async ({ page }) => {
      await search(page, "ب");
      await scrollResults(page, 400);
      await page.reload();
      await expect(
        page.getByRole("status").filter({ hasText: /results? for/ }),
      ).toBeVisible();
      await page.waitForTimeout(300);
      expect(await resultsScroll(page)).toBe(0);
    });
  });
}
