import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";

/** storage key the app uses for the theme choice */
export const THEME_STORAGE_KEY = "rhizai-theme";

/**
 * makes the next page loads start in a theme, the same way a saved choice would.
 * @param page the page
 * @param theme the saved theme choice
 */
export async function startInTheme(
  page: Page,
  theme: "light" | "dark",
): Promise<void> {
  await page.addInitScript(
    ([key, value]) => window.localStorage.setItem(key, value),
    [THEME_STORAGE_KEY, theme] as const,
  );
}

/**
 * fails the test on any axe violation (wcag 2.x a and aa, plus best practice).
 * @param page the page to scan
 */
export async function expectNoAxeViolations(page: Page): Promise<void> {
  // axe reads colours as they are right now, so let any fade or zoom finish first
  await page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        // a cancelled animation (a popover unmounting) rejects, which is fine here
        .map((animation) => animation.finished.catch(() => undefined)),
    ),
  );
  const results = await new AxeBuilder({ page })
    .withTags([
      "wcag2a",
      "wcag2aa",
      "wcag21a",
      "wcag21aa",
      "wcag22aa",
      "best-practice",
    ])
    .analyze();
  expect(
    results.violations.map(
      (violation) =>
        `${violation.id}: ${violation.help} (${violation.nodes.map((node) => node.target.join(" ")).join(", ")})`,
    ),
  ).toEqual([]);
}

/**
 * adds a tall block to the end of the main pane so the page has something to scroll.
 * @param page the page
 * @returns nothing, the block has the test id `tall-content`
 */
export async function addTallContent(page: Page): Promise<void> {
  await page.evaluate(() => {
    const pane = document.querySelector('section[aria-label="Entry"]');
    const block = document.createElement("div");
    block.dataset.testid = "tall-content";
    block.style.height = "2000px";
    block.textContent = "end of content";
    pane?.append(block);
  });
}

/**
 * loads a page and waits for its fonts, so measurements are not taken while text is still swapping fonts.
 * @param page the page
 * @param path the address to open
 */
export async function gotoSettled(page: Page, path: string): Promise<void> {
  await page.goto(path);
  await page.evaluate(() => document.fonts.ready);
}

/**
 * presses a key, then waits two animation frames. base ui's focus guards hand focus back on the
 * next frame, which no human tabs fast enough to beat but a script can.
 * @param page the page
 * @param key the key to press, e.g. `Tab`
 */
export async function pressAndSettle(page: Page, key: string): Promise<void> {
  await page.keyboard.press(key);
  await page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
}
