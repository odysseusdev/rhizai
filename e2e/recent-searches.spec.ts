import { expect, type Page, test } from "@playwright/test";
import { expectNoAxeViolations, gotoSettled } from "./helpers";

const SEARCH = "ابن";

/** where the app keeps the recent searches. kept here so the test can wait for a search to be saved. */
const STORAGE_KEY = "rhizai-recent-searches";

/**
 * searches for ابن (son) and opens its entry, which is what records the search.
 * @param page the page
 */
async function searchAndOpen(page: Page): Promise<void> {
  await gotoSettled(page, `/search?q=${encodeURIComponent(SEARCH)}`);
  await page
    .getByRole("region", { name: /^Words/ })
    .getByRole("link")
    .filter({ hasText: /^son/ })
    .first()
    .click();
  await expect(page).toHaveURL(/\/word\/\d+/);
  // the search is recorded a moment after the entry renders, so wait for it to be stored before the test moves on (a person cannot
  // leave that fast, but a script can)
  await expect
    .poll(() => page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY))
    .toContain(SEARCH);
}

const list = (page: Page) =>
  page.getByRole("region", { name: "Recent searches" });

test("a search that led to an entry shows on the landing screen and can be run again", async ({
  page,
}) => {
  await gotoSettled(page, "/");
  await expect(list(page)).toHaveCount(0);

  await searchAndOpen(page);
  await page.getByRole("link", { name: "rhizai, back to the start" }).click();
  await expect(page).toHaveURL("/");
  await expect(list(page).getByRole("button", { name: SEARCH })).toBeVisible();

  await list(page).getByRole("button", { name: SEARCH }).click();
  await expect(page).toHaveURL(/\/search\?q=/);
  await expect(page.getByRole("searchbox", { name: "Search" })).toHaveValue(
    SEARCH,
  );
  await expect(
    page.getByRole("status").filter({ hasText: /results? for/ }),
  ).toBeVisible();
});

test("clearing empties the list, and it stays empty after a reload", async ({
  page,
}) => {
  await searchAndOpen(page);
  await gotoSettled(page, "/");
  await expect(list(page)).toBeVisible();
  await page.getByRole("button", { name: "Clear recent searches" }).click();
  await expect(list(page)).toHaveCount(0);
  await expect(page.getByRole("searchbox", { name: "Search" })).toBeFocused();
  await page.reload();
  await expect(page.getByRole("searchbox", { name: "Search" })).toBeVisible();
  await expect(list(page)).toHaveCount(0);
});

test("the empty search screen shows the list in place of the empty state", async ({
  page,
}) => {
  await gotoSettled(page, "/search");
  await expect(page.getByText("Nothing here yet")).toBeVisible();
  await searchAndOpen(page);
  await gotoSettled(page, "/search");
  await expect(list(page).getByRole("button", { name: SEARCH })).toBeVisible();
  await expect(page.getByText("Nothing here yet")).toHaveCount(0);
});

test("the list passes axe and the 320px check on the landing and search screens, in both themes", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await searchAndOpen(page);
  for (const theme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: theme });
    for (const path of ["/", "/search"]) {
      await gotoSettled(page, path);
      await expect(list(page)).toBeVisible();
      await expectNoAxeViolations(page);
      const overflow: boolean = await page.evaluate(
        () =>
          document.documentElement.scrollWidth >
          document.documentElement.clientWidth,
      );
      expect(overflow, `${theme} ${path}`).toBe(false);
    }
  }
});
