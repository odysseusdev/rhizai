import { expect, test } from "@playwright/test";
import {
  addTallContent,
  expectNoAxeViolations,
  gotoSettled,
  startInTheme,
} from "./helpers";

// any unknown address shows the not-found screen inside the frame
const FRAME_PATH = "/nowhere";

test.describe("narrow frame", () => {
  test.use({ viewport: { width: 320, height: 640 } });

  test("has no sideways scroll at 320px", async ({ page }) => {
    await page.goto(FRAME_PATH);
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test("the wordmark scrolls away and the bar stays put", async ({ page }) => {
    await page.goto(FRAME_PATH);
    await addTallContent(page);
    const wordmark = page
      .getByRole("link", { name: "rhizai, back to the start" })
      .first();
    const bar = page.getByRole("searchbox", { name: "Search" });
    const barBefore = await bar.boundingBox();
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    const wordmarkBox = await wordmark.boundingBox();
    const barAfter = await bar.boundingBox();
    expect((wordmarkBox?.y ?? 0) + (wordmarkBox?.height ?? 0)).toBeLessThan(0);
    expect(barAfter?.y).toBe(barBefore?.y);
  });

  test("the last item scrolls clear of the bar", async ({ page }) => {
    await page.goto(FRAME_PATH);
    await addTallContent(page);
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    const last = await page.getByTestId("tall-content").boundingBox();
    const bar = await page
      .getByRole("searchbox", { name: "Search" })
      .boundingBox();
    expect((last?.y ?? 0) + (last?.height ?? 0)).toBeLessThanOrEqual(
      bar?.y ?? 0,
    );
  });

  test("shows only one pane", async ({ page }) => {
    await page.goto(FRAME_PATH);
    await expect(page.getByRole("region", { name: "Entry" })).toBeVisible();
    await expect(
      page.getByRole("region", { name: "Root and pattern" }),
    ).toBeHidden();
  });

  test("bar buttons are at least 44px", async ({ page }) => {
    await page.goto(FRAME_PATH);
    for (const name of ["reading mode", "menu"]) {
      const box = await page.getByRole("button", { name }).boundingBox();
      expect(box?.width ?? 0).toBeGreaterThanOrEqual(44);
      expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
    }
  });
});

test.describe("wide frame", () => {
  test.use({ viewport: { width: 1024, height: 768 } });

  test("shows two panes with a divider spanning their full height", async ({
    page,
  }) => {
    await page.goto(FRAME_PATH);
    const left = page.getByRole("region", { name: "Entry" });
    const right = page.getByRole("region", { name: "Root and pattern" });
    await expect(left).toBeVisible();
    await expect(right).toBeVisible();
    const leftBox = await left.boundingBox();
    const rightBox = await right.boundingBox();
    expect(rightBox?.height).toBe(leftBox?.height);
    expect(
      Math.abs((leftBox?.width ?? 0) - (rightBox?.width ?? 1)),
    ).toBeLessThan(2);
    const dividerWidth = await right.evaluate(
      (element) => getComputedStyle(element).borderInlineStartWidth,
    );
    expect(dividerWidth).not.toBe("0px");
  });

  test("scrolling one pane leaves the other and the wordmark still", async ({
    page,
  }) => {
    await page.goto(FRAME_PATH);
    await addTallContent(page);
    const left = page.getByRole("region", { name: "Entry" });
    const right = page.getByRole("region", { name: "Root and pattern" });
    const wordmark = page
      .getByRole("link", { name: "rhizai, back to the start" })
      .first();
    const wordmarkBefore = await wordmark.boundingBox();
    await left.evaluate((element) => element.scrollTo(0, element.scrollHeight));
    expect(await left.evaluate((element) => element.scrollTop)).toBeGreaterThan(
      0,
    );
    expect(await right.evaluate((element) => element.scrollTop)).toBe(0);
    expect(await wordmark.boundingBox()).toEqual(wordmarkBefore);
  });

  test("the bar is a centred group", async ({ page }) => {
    await gotoSettled(page, FRAME_PATH);
    const reading = await page
      .getByRole("button", { name: "Reading mode" })
      .boundingBox();
    const menu = await page.getByRole("button", { name: "Menu" }).boundingBox();
    if (reading === null || menu === null) {
      throw new Error("could not measure the bar");
    }
    const groupMiddleX = (reading.x + menu.x + menu.width) / 2;
    expect(Math.abs(groupMiddleX - 512)).toBeLessThan(2);
  });

  test("resizing across the breakpoint switches layouts", async ({ page }) => {
    await page.goto(FRAME_PATH);
    const right = page.getByRole("region", { name: "Root and pattern" });
    await page.setViewportSize({ width: 700, height: 768 });
    await expect(right).toBeHidden();
    await page.setViewportSize({ width: 900, height: 768 });
    await expect(right).toBeVisible();
  });
});

for (const theme of ["light", "dark"] as const) {
  test(`frame has no axe violations in ${theme}`, async ({ page }) => {
    await startInTheme(page, theme);
    await page.goto(FRAME_PATH);
    await expect(
      page.getByRole("heading", { name: "Page not found" }),
    ).toBeVisible();
    await expectNoAxeViolations(page);
  });
}
