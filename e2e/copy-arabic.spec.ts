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
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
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
    page.getByRole("status").filter({ hasText: "Copied" }),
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
  const status = page.getByRole("status").filter({ hasText: "Copied" });
  await expect(status).toBeVisible();
  await expect(status).toBeHidden({ timeout: 5000 });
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
