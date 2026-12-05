import { expect, type Page, test } from "@playwright/test";
import { expectNoAxeViolations, gotoSettled, startInTheme } from "./helpers";

const STYLE_KEY = "rhizai-transliteration-style";

/**
 * saves the simple style for the next page loads, the way a choice in settings would.
 * @param page the page
 */
async function startSimple(page: Page): Promise<void> {
  await page.addInitScript(
    ([key, value]) => window.localStorage.setItem(key, value),
    [STYLE_KEY, "simple"] as const,
  );
}

/**
 * opens the word for "book" from a search.
 * @param page the page
 */
async function openBook(page: Page): Promise<void> {
  await gotoSettled(page, `/search?q=${encodeURIComponent("كتاب")}`);
  await page
    .getByRole("region", { name: /^Words/ })
    .getByRole("link")
    .filter({ hasText: /^book/ })
    .first()
    .click();
  await expect(page).toHaveURL(/\/word\/\d+/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
}

test("choosing simple in settings changes the word at once and survives a reload", async ({
  page,
}) => {
  await openBook(page);
  const pane = page.getByRole("region", { name: "Entry" });
  await expect(pane).toContainText("kitāb");

  await page.getByRole("button", { name: "Menu" }).click();
  await page.getByRole("button", { name: "Settings" }).click();
  const dialog = page.getByRole("dialog", { name: "Settings" });
  await dialog.getByRole("button", { name: "kaatib" }).click();
  await expect(dialog.getByRole("region", { name: "Preview" })).toContainText(
    "al-3arabii",
  );
  await page.keyboard.press("Escape");
  await expect(pane.getByText("kitaab", { exact: true })).toBeVisible();

  await page.reload();
  await expect(
    page.getByRole("region", { name: "Entry" }).getByText("kitaab"),
  ).toBeVisible();
});

test("simple shows on a word, a root and a result row", async ({ page }) => {
  await startSimple(page);
  await openBook(page);
  await expect(page.getByText("kitaab", { exact: true }).first()).toBeVisible();

  // the visible text is hidden from screen readers, and the scholarly form is read instead
  const visible = page.getByText("kitaab", { exact: true }).first();
  await expect(visible).toHaveAttribute("aria-hidden", "true");
  await expect(
    page.getByRole("region", { name: "Entry" }).getByText("kitāb").first(),
  ).toHaveClass(/sr-only/);

  // a result row
  await gotoSettled(page, `/search?q=${encodeURIComponent("كتاب")}`);
  await expect(
    page
      .getByRole("region", { name: /^Words/ })
      .getByRole("link")
      .filter({ hasText: /^book/ })
      .first(),
  ).toContainText("kitaab");

  // a root: its word list
  await gotoSettled(page, `/search?q=${encodeURIComponent("كتب")}`);
  await page.locator("a[href^='/root/']").first().click();
  await expect(page).toHaveURL(/\/root\/\d+/);
  const list = page
    .getByRole("region", { name: "Root and pattern" })
    .getByRole("list");
  await expect(list).toContainText("kitaab");
});

for (const theme of ["light", "dark"] as const) {
  test(`has no axe violations in the ${theme} theme with simple on`, async ({
    page,
  }) => {
    await startInTheme(page, theme);
    await startSimple(page);
    await openBook(page);
    await expectNoAxeViolations(page);
  });
}
