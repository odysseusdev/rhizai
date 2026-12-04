import { expect, test } from "@playwright/test";
import { gotoSettled } from "./helpers";

const WIDE = { width: 1280, height: 800 };
const NARROW = { width: 390, height: 800 };

const searchBox = (page: import("@playwright/test").Page) =>
  page.getByRole("searchbox", { name: "Search" });

test.describe("on a wide screen", () => {
  test.use({ viewport: WIDE });

  test("Ctrl+K focuses the search pill from the landing screen", async ({
    page,
  }) => {
    await gotoSettled(page, "/");
    await expect(searchBox(page)).not.toBeFocused();
    await page.keyboard.press("Control+k");
    await expect(searchBox(page)).toBeFocused();
  });

  test("Ctrl+K focuses the pill from an entry, and a slash types nothing anywhere", async ({
    page,
  }) => {
    await gotoSettled(page, `/search?q=${encodeURIComponent("ابن")}`);
    await page
      .getByRole("region", { name: /^Words/ })
      .getByRole("link")
      .filter({ hasText: /^son/ })
      .first()
      .click();
    await expect(page).toHaveURL(/\/word\/\d+/);
    // opening an entry moves focus to its heading, so wait for that before using the shortcut
    await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
    await page.keyboard.press("/");
    await expect(searchBox(page)).not.toBeFocused();
    await page.keyboard.press("Control+k");
    await expect(searchBox(page)).toBeFocused();
  });

  test("Escape clears the pill and leaves it", async ({ page }) => {
    await gotoSettled(page, `/search?q=${encodeURIComponent("كتب")}`);
    await searchBox(page).click();
    await page.keyboard.press("Escape");
    await expect(searchBox(page)).toHaveValue("");
    await expect(searchBox(page)).not.toBeFocused();
    await expect(page).toHaveURL(/\/search$/);
  });

  test("Ctrl+K does nothing while the menu is open", async ({ page }) => {
    await gotoSettled(page, "/nowhere");
    await page.getByRole("button", { name: "Menu" }).click();
    await expect(page.getByRole("dialog", { name: "Menu" })).toBeVisible();
    await page.keyboard.press("Control+k");
    await expect(searchBox(page)).not.toBeFocused();
  });

  test("the pill lists its shortcut", async ({ page }) => {
    await gotoSettled(page, "/");
    await expect(searchBox(page)).toHaveAttribute(
      "aria-keyshortcuts",
      "Control+K Meta+K",
    );
  });
});

test.describe("on a narrow screen", () => {
  test.use({ viewport: NARROW });

  // Escape is left out on purpose: Chrome clears a search input on Escape by itself, which is the browser's and not ours
  test("Ctrl+K does nothing and the pill lists no shortcut", async ({
    page,
  }) => {
    await gotoSettled(page, `/search?q=${encodeURIComponent("كتب")}`);
    await page.keyboard.press("Control+k");
    await expect(searchBox(page)).not.toBeFocused();
    await expect(searchBox(page)).not.toHaveAttribute("aria-keyshortcuts");
  });
});
