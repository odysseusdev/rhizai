import { expect, test } from "@playwright/test";
import { gotoSettled } from "./helpers";

test.use({ viewport: { width: 1280, height: 800 } });

// absolutely positioned text for screen readers (`sr-only`) inside a pane used to be placed against the page, not the pane,
// which made the page itself taller than the window. scrolling past the end of the shorter pane then scrolled the whole page.
test("on the two-pane layout the page itself never scrolls, only the panes do", async ({
  page,
}) => {
  await gotoSettled(page, `/search?q=${encodeURIComponent("كتب")}`);
  await page
    .getByRole("region", { name: /^Words/ })
    .getByRole("link")
    .first()
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();

  const heights = await page.evaluate(() => ({
    document: document.scrollingElement?.scrollHeight ?? 0,
    window: window.innerHeight,
  }));
  expect(heights.document).toBe(heights.window);

  // keep scrolling over the short left pane, well past its end
  await page.mouse.move(300, 400);
  for (let step = 0; step < 10; step++) {
    await page.mouse.wheel(0, 600);
  }
  await page.waitForTimeout(200);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});
