import { expect, type Page, test } from "@playwright/test";
import { expectNoAxeViolations, gotoSettled, startInTheme } from "./helpers";

/**
 * searches for ابن (son), which has more meanings, forms and an etymology, and opens it.
 * @param page the page
 */
async function openSon(page: Page): Promise<void> {
  await gotoSettled(page, `/search?q=${encodeURIComponent("ابن")}`);
  await expect(
    page.getByRole("status").filter({ hasText: /results? for/ }),
  ).toBeVisible();
  await page
    .getByRole("region", { name: /^Words/ })
    .getByRole("link")
    .filter({ hasText: /^son/ })
    .first()
    .click();
  await expect(page).toHaveURL(/\/word\/\d+/);
  await expect(page.getByRole("button", { name: "Etymology" })).toBeVisible();
}

/**
 * opens every detail row by clicking its heading and waits for each one's content to show.
 * @param page the page
 */
async function openEveryRow(page: Page): Promise<void> {
  for (const name of ["More meanings", "Plurals and forms", "Etymology"]) {
    const row = page.getByRole("button", { name });
    await row.click();
    await expect(row).toHaveAttribute("aria-expanded", "true");
  }
  // the loading states have gone: every file arrived
  await expect(
    page.getByRole("status").filter({ hasText: "Loading" }),
  ).toHaveCount(0);
  await expect(page.getByRole("alert")).toHaveCount(0);
}

test.describe("detail rows", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("open and close with the keyboard alone", async ({ page }) => {
    await openSon(page);
    const row = page.getByRole("button", { name: "Etymology" });
    await row.focus();
    await expect(row).toHaveAttribute("aria-expanded", "false");

    await page.keyboard.press("Enter");
    await expect(row).toHaveAttribute("aria-expanded", "true");
    await expect(
      page.getByText(/Proto-Semitic|Inherited|From /).first(),
    ).toBeVisible();
    await expect(row).toBeFocused();

    await page.keyboard.press("Space");
    await expect(row).toHaveAttribute("aria-expanded", "false");
    await expect(row).toBeFocused();
  });

  test("Tab reaches each row in order", async ({ page }) => {
    await openSon(page);
    await page.getByRole("button", { name: "More meanings" }).focus();
    await page.keyboard.press("Tab");
    await expect(
      page.getByRole("button", { name: "Plurals and forms" }),
    ).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: "Etymology" })).toBeFocused();
  });
});

for (const theme of ["light", "dark"] as const) {
  test.describe(`detail rows open in the ${theme} theme`, () => {
    test.use({ viewport: { width: 390, height: 844 } });
    test.beforeEach(async ({ page }) => {
      await startInTheme(page, theme);
    });

    test("have no axe violations", async ({ page }) => {
      await openSon(page);
      await openEveryRow(page);
      await expectNoAxeViolations(page);
    });
  });
}

test.describe("detail rows at 320px", () => {
  test.use({ viewport: { width: 320, height: 640 } });

  test("have no sideways scroll with every row open", async ({ page }) => {
    await openSon(page);
    await openEveryRow(page);
    const overflow: number = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
