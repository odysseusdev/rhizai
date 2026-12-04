import { expect, type Page, test } from "@playwright/test";
import { gotoSettled } from "./helpers";

/**
 * opens the first word for a search, which has a root and so shows the view strip.
 * @param page the page
 */
async function openWord(page: Page): Promise<void> {
  await gotoSettled(page, `/search?q=${encodeURIComponent("كاتبون")}`);
  await page
    .getByRole("region", { name: /^Words/ })
    .getByRole("link")
    .first()
    .click();
  await expect(page).toHaveURL(/\/word\/\d+/);
}

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 500 } });

  test("the strip stays at the top while the entry scrolls, and the wordmark does not", async ({
    page,
  }) => {
    await openWord(page);
    const strip = page.getByRole("tablist");
    await expect(strip).toBeVisible();
    // let the page settle after opening the word (the view transition and focus move)
    await page.waitForTimeout(500);
    await page.evaluate(() => {
      const block = document.createElement("div");
      block.style.height = "2000px";
      // inside the tab panel, where real content is, so the strip's container is as tall as the entry
      document.querySelector('[role="tabpanel"]')?.append(block);
    });
    await page.evaluate(() => window.scrollTo(0, 800));
    await expect
      .poll(() => page.evaluate(() => window.scrollY))
      .toBeGreaterThan(500);
    const box = await strip.boundingBox();
    // a little air above it, but it is up against the top
    expect(box?.y ?? 999).toBeGreaterThanOrEqual(8);
    expect(box?.y ?? 999).toBeLessThan(24);
    // it fills the width, with the page's side margin
    expect(box?.width ?? 0).toBeGreaterThan(390 - 40);
    await expect(
      page.getByRole("link", { name: /back to the start/ }),
    ).not.toBeInViewport();
    // choosing a segment still works from down the page
    await page.getByRole("tab", { name: /Root/ }).click();
    await expect(page).toHaveURL(/\/root\/\d+/);
  });
});

test.describe("on a wide screen", () => {
  test.use({ viewport: { width: 1280, height: 500 } });

  test("the right pane's tabs stay at the top of the pane", async ({
    page,
  }) => {
    await gotoSettled(page, `/search?q=${encodeURIComponent("كاتبون")}`);
    await page
      .getByRole("region", { name: /^Words/ })
      .getByRole("link")
      .first()
      .click();
    const pane = page.getByRole("region", { name: "Root and pattern" });
    const tabs = pane.getByRole("tablist");
    await expect(tabs).toBeVisible();
    await pane.evaluate((element) => {
      const block = document.createElement("div");
      block.style.height = "2000px";
      element.querySelector('[role="tabpanel"]')?.append(block);
      element.scrollTop = 600;
    });
    await expect
      .poll(() => pane.evaluate((element) => element.scrollTop))
      .toBeGreaterThan(300);
    const paneBox = await pane.boundingBox();
    const tabsBox = await tabs.boundingBox();
    expect((tabsBox?.y ?? 999) - (paneBox?.y ?? 0)).toBeGreaterThanOrEqual(8);
    expect((tabsBox?.y ?? 999) - (paneBox?.y ?? 0)).toBeLessThan(24);
    expect(tabsBox?.width ?? 0).toBeGreaterThan((paneBox?.width ?? 0) - 40);
  });
});
