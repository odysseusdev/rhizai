import { expect, type Page, test } from "@playwright/test";
import { gotoSettled } from "./helpers";

/**
 * plays a real touch gesture through the browser, so the page sees touch pointer events and applies `touch-action`.
 * @param page the page
 * @param from the start point
 * @param to the end point
 */
async function swipe(
  page: Page,
  from: { x: number; y: number },
  to: { x: number; y: number },
): Promise<void> {
  const session = await page.context().newCDPSession(page);
  const steps = 8;
  await session.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [from],
  });
  for (let step = 1; step <= steps; step++) {
    await session.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [
        {
          x: from.x + ((to.x - from.x) * step) / steps,
          y: from.y + ((to.y - from.y) * step) / steps,
        },
      ],
    });
  }
  await session.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await session.detach();
}

/**
 * opens the first word for a search that has a root.
 * @param page the page
 */
async function openWordWithRoot(page: Page): Promise<void> {
  await gotoSettled(page, `/search?q=${encodeURIComponent("كاتبون")}`);
  await page
    .getByRole("region", { name: /^Words/ })
    .getByRole("link")
    .first()
    .click();
  await expect(page).toHaveURL(/\/word\/\d+/);
  await expect(page.getByRole("tab", { name: /Root/ })).toBeVisible();
}

test.describe("swipe on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test("a swipe changes the view and the strip follows", async ({ page }) => {
    await openWordWithRoot(page);
    await swipe(page, { x: 300, y: 500 }, { x: 100, y: 505 });
    await expect(page).toHaveURL(/\/root\/\d+/);
    await expect(page.getByRole("tab", { name: /Root/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );

    // touches go nowhere while the slide plays
    await page.waitForTimeout(400);
    await swipe(page, { x: 100, y: 500 }, { x: 300, y: 500 });
    await expect(page).toHaveURL(/\/word\/\d+/);
    await expect(page.getByRole("tab", { name: /Word/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });

  test("swiping back on the first view does nothing", async ({ page }) => {
    await openWordWithRoot(page);
    const address: string = page.url();
    await swipe(page, { x: 100, y: 500 }, { x: 300, y: 500 });
    await page.waitForTimeout(300);
    expect(page.url()).toBe(address);
  });

  test("a vertical scroll does not change the view", async ({ page }) => {
    await openWordWithRoot(page);
    const address: string = page.url();
    await swipe(page, { x: 200, y: 600 }, { x: 190, y: 200 });
    await page.waitForTimeout(300);
    expect(page.url()).toBe(address);
  });

  test("a swipe from the screen edge is left to the phone", async ({
    page,
  }) => {
    await openWordWithRoot(page);
    const address: string = page.url();
    await swipe(page, { x: 380, y: 500 }, { x: 150, y: 500 });
    await page.waitForTimeout(300);
    expect(page.url()).toBe(address);
  });

  test("the tabs still work with the keyboard", async ({ page }) => {
    await openWordWithRoot(page);
    await page.getByRole("tab", { name: /Word/ }).focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("tab", { name: /Root/ })).toBeFocused();
  });
});

test.describe("swipe on a wide screen", () => {
  test.use({ viewport: { width: 1280, height: 800 }, hasTouch: true });

  test("is ignored on the left pane, which only ever holds one entry", async ({
    page,
  }) => {
    await openWordWithRoot(page);
    const address: string = page.url();
    await swipe(page, { x: 400, y: 400 }, { x: 150, y: 400 });
    await page.waitForTimeout(300);
    expect(page.url()).toBe(address);
  });

  test("on the right pane it moves between root and pattern, and the word stays", async ({
    page,
  }) => {
    await openWordWithRoot(page);
    const wordAddress: string = new URL(page.url()).pathname;
    const rootTab = page.getByRole("tab", { name: /Root/ });
    const patternTab = page.getByRole("tab", { name: /Pattern/ });
    await expect(rootTab).toHaveAttribute("aria-selected", "true");

    await swipe(page, { x: 1000, y: 500 }, { x: 750, y: 505 });
    await expect(patternTab).toHaveAttribute("aria-selected", "true");
    expect(new URL(page.url()).pathname).toBe(wordAddress);

    // touches go nowhere while the slide plays
    await page.waitForTimeout(400);
    await swipe(page, { x: 750, y: 500 }, { x: 1000, y: 500 });
    await expect(rootTab).toHaveAttribute("aria-selected", "true");
  });

  test("on the right pane a vertical scroll does not change the tab", async ({
    page,
  }) => {
    await openWordWithRoot(page);
    await swipe(page, { x: 900, y: 650 }, { x: 890, y: 250 });
    await page.waitForTimeout(300);
    await expect(page.getByRole("tab", { name: /Root/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });
});
