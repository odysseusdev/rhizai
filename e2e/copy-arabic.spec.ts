import { expect, type Page, test } from "@playwright/test";
import { expectNoAxeViolations, gotoSettled } from "./helpers";

test.use({ permissions: ["clipboard-read", "clipboard-write"] });

/**
 * searches for ابن (son) and opens it, which has harakat in its heading to lose in bare mode.
 * @param page the page
 */
async function openWord(page: Page): Promise<void> {
  await gotoSettled(page, `/search?q=${encodeURIComponent("ابن")}`);
  await page
    .getByRole("region", { name: /^Words/ })
    .getByRole("link")
    .filter({ hasText: /^son/ })
    .first()
    .click();
  await expect(page).toHaveURL(/\/word\/\d+/);
  // the results screen has a level-one heading too, so wait for the one that has focus: the opened entry's
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
}

/**
 * reads the system clipboard in the page.
 * @param page the page
 * @returns the clipboard text
 */
async function readClipboard(page: Page): Promise<string> {
  return page.evaluate(() => navigator.clipboard.readText());
}

test("copies the heading word as the reading mode shows it", async ({
  page,
}) => {
  await openWord(page);
  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).toBeVisible();
  const shown: string = (await heading.textContent()) ?? "";

  await page.getByRole("button", { name: /^Copy Arabic:/ }).click();
  await expect(
    page.locator("[aria-live=polite]").filter({ hasText: "Copied" }),
  ).toBeVisible();
  expect(await readClipboard(page)).toBe(shown);

  // full, then vowels, then bare: the copy follows what is on screen
  await page.getByRole("button", { name: "Reading mode: Full" }).click();
  await page.getByRole("button", { name: "Reading mode: Vowels" }).click();
  await expect(heading).not.toHaveText(/[ً-ٟ]/);
  const bare: string = (await heading.textContent()) ?? "";
  await page.getByRole("button", { name: /^Copy Arabic:/ }).click();
  expect(await readClipboard(page)).toBe(bare);
  expect(bare).not.toBe(shown);
});

test("the message goes away on its own", async ({ page }) => {
  await openWord(page);
  await page.getByRole("button", { name: /^Copy Arabic:/ }).click();
  const status = page
    .locator("[aria-live=polite]")
    .filter({ hasText: "Copied" });
  await expect(status).toBeVisible();
  await expect(status).toBeHidden({ timeout: 5000 });
});

test("the button sits in the header's corner and the word stays centred", async ({
  page,
}) => {
  await openWord(page);
  const header = page
    .locator("header")
    .filter({ has: page.getByRole("heading", { level: 1 }) });
  const headerBox = await header.boundingBox();
  const headingBox = await page
    .getByRole("heading", { level: 1 })
    .boundingBox();
  const buttonBox = await page
    .getByRole("button", { name: /^Copy Arabic:/ })
    .boundingBox();
  if (!headerBox || !headingBox || !buttonBox) {
    throw new Error("missing boxes");
  }
  const headerMiddle: number = headerBox.x + headerBox.width / 2;
  expect(
    Math.abs(headingBox.x + headingBox.width / 2 - headerMiddle),
  ).toBeLessThan(2);
  // top trailing corner, clear of the heading
  expect(buttonBox.x + buttonBox.width).toBeGreaterThan(
    headerBox.x + headerBox.width - 16,
  );
  expect(buttonBox.y + buttonBox.height).toBeLessThanOrEqual(headingBox.y);
});

test("showing the message does not move the heading", async ({ page }) => {
  await openWord(page);
  const heading = page.getByRole("heading", { level: 1 });
  const before = await heading.boundingBox();
  await page.getByRole("button", { name: /^Copy Arabic:/ }).click();
  await expect(
    page.locator("[aria-live=polite]").filter({ hasText: "Copied" }),
  ).toBeVisible();
  expect(await heading.boundingBox()).toEqual(before);
});

test("says what to do when the clipboard refuses", async ({ page }) => {
  await openWord(page);
  await page.evaluate(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error("denied"));
  });
  await page.getByRole("button", { name: /^Copy Arabic:/ }).click();
  await expect(
    page.getByText("Couldn't copy. Select the word and copy it instead."),
  ).toBeVisible();
});

test("the button is a 44px target and passes axe, with and without a message", async ({
  page,
}) => {
  await openWord(page);
  const button = page.getByRole("button", { name: /^Copy Arabic:/ });
  const box = await button.boundingBox();
  expect(box?.width).toBeGreaterThanOrEqual(44);
  expect(box?.height).toBeGreaterThanOrEqual(44);
  await expectNoAxeViolations(page);
  await button.click();
  await expectNoAxeViolations(page);
});

test("an entry with the copy button passes axe and fits 320px wide, in both themes", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 700 });
  for (const theme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: theme });
    await openWord(page);
    await expectNoAxeViolations(page);
    // the failure message is the longest, so it is the one most likely to push the page sideways
    await page.evaluate(() => {
      navigator.clipboard.writeText = () => Promise.reject(new Error("denied"));
    });
    await page.getByRole("button", { name: /^Copy Arabic:/ }).click();
    await expect(page.getByText("Couldn't copy.")).toBeVisible();
    await expectNoAxeViolations(page);
    const overflow: boolean = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth,
    );
    expect(overflow, theme).toBe(false);
  }
});
