import { expect, type Page, test } from "@playwright/test";

const FRAME_PATH = "/nowhere";

/**
 * the longest animation or transition time on an element, in seconds.
 * @param page the page
 * @param selector the element to measure
 * @returns the longest duration found
 */
async function longestMotionSeconds(
  page: Page,
  selector: string,
): Promise<number> {
  return page.locator(selector).evaluate((element) => {
    const style = getComputedStyle(element);
    const toSeconds = (list: string): number[] =>
      list.split(",").map((part) => Number.parseFloat(part));
    return Math.max(
      ...toSeconds(style.animationDuration),
      ...toSeconds(style.transitionDuration),
    );
  });
}

for (const surface of [
  {
    name: "menu popover",
    selector: '[data-slot="popover-content"]',
    open: async (page: Page) => {
      await page.getByRole("button", { name: "Menu" }).click();
    },
  },
  {
    name: "about modal",
    selector: '[data-slot="dialog-content"]',
    open: async (page: Page) => {
      await page.getByRole("button", { name: "Menu" }).click();
      await page.getByRole("button", { name: "About" }).click();
    },
  },
]) {
  test(`${surface.name} animates briefly by default`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto(FRAME_PATH);
    await surface.open(page);
    const seconds = await longestMotionSeconds(page, surface.selector);
    expect(seconds).toBeGreaterThan(0.05);
    expect(seconds).toBeLessThanOrEqual(0.35);
  });

  test(`${surface.name} appears instantly when reduced motion is on`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(FRAME_PATH);
    await surface.open(page);
    const seconds = await longestMotionSeconds(page, surface.selector);
    expect(seconds).toBeLessThan(0.001);
  });
}

test("the scrim fades by default and not under reduced motion", async ({
  page,
}) => {
  await page.goto(FRAME_PATH);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.getByRole("button", { name: "Menu" }).click();
  await page.getByRole("button", { name: "About" }).click();
  expect(
    await longestMotionSeconds(page, '[data-slot="dialog-overlay"]'),
  ).toBeGreaterThan(0.05);
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(
    await longestMotionSeconds(page, '[data-slot="dialog-overlay"]'),
  ).toBeLessThan(0.001);
});
