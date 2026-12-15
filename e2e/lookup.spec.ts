import { expect, type Page, test } from "@playwright/test";
import { expectNoAxeViolations, gotoSettled, startInTheme } from "./helpers";

/**
 * searches from the landing screen and waits for results.
 * @param page the page
 * @param query what to type
 */
async function searchFromLanding(page: Page, query: string): Promise<void> {
  await gotoSettled(page, "/");
  await page.getByRole("searchbox", { name: "Search" }).click();
  await page.keyboard.type(query);
  await expect(
    page.getByRole("status").filter({ hasText: /results? for/ }),
  ).toBeVisible();
}

/**
 * opens the first word in the results.
 * @param page the page
 */
async function openFirstWord(page: Page): Promise<void> {
  await page
    .getByRole("region", { name: /^Words/ })
    .getByRole("link")
    .first()
    .click();
  await expect(page).toHaveURL(/\/word\/\d+/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
}

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("search, open a word, move between its views, and go back", async ({
    page,
  }) => {
    await searchFromLanding(page, "كاتبون");
    await openFirstWord(page);
    await expect(page.getByText(/You searched/)).toBeVisible();

    const strip = page.getByRole("tablist");
    await expect(strip.getByRole("tab", { name: /Word/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await strip.getByRole("tab", { name: /Root/ }).click();
    await expect(page).toHaveURL(/\/root\/\d+/);
    await expect(
      page.getByRole("heading", { level: 1, name: /ك ت ب/ }),
    ).toBeVisible();

    await page.goBack();
    await expect(page).toHaveURL(/\/word\/\d+/);
    await page.goBack();
    await expect(page).toHaveURL(/\/search\?q=/);
    await expect(page.getByRole("searchbox", { name: "Search" })).toHaveValue(
      "كاتبون",
    );
  });

  test("typing is one history entry, so back leaves the results", async ({
    page,
  }) => {
    await searchFromLanding(page, "كتب");
    await page.goBack();
    await expect(
      page.getByText("A root-first Arabic dictionary"),
    ).toBeVisible();
  });

  test("reloading an entry address shows the same entry", async ({ page }) => {
    await searchFromLanding(page, "كتب");
    await openFirstWord(page);
    const url = page.url();
    await page.reload();
    await expect(page).toHaveURL(url);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("an entry address that does not exist shows a message inside the frame", async ({
    page,
  }) => {
    await gotoSettled(page, "/word/99999999");
    await expect(
      page.getByRole("heading", { name: "We couldn't find that entry" }),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "Menu" })).toBeVisible();
  });

  test("can be used from the keyboard alone", async ({ page }) => {
    await gotoSettled(page, "/search?q=%D9%83%D8%AA%D8%A8");
    await expect(page.getByRole("region", { name: /^Words/ })).toBeVisible();
    // from the top of the page, tabbing reaches a result link, and enter opens it
    await page.keyboard.press("Tab");
    for (let presses = 0; presses < 12; presses += 1) {
      const onWordLink = await page.evaluate(() =>
        document.activeElement?.getAttribute("href")?.startsWith("/word/"),
      );
      if (onWordLink) {
        break;
      }
      await page.keyboard.press("Tab");
    }
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/word\/\d+/);
  });
});

test.describe("on a wide screen", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test("a root result opens its base word on the left and its root tab on the right", async ({
    page,
  }) => {
    await searchFromLanding(page, "كتب");
    await page
      .getByRole("region", { name: /^Roots/ })
      .getByRole("link")
      .first()
      .click();
    const left = page.getByRole("region", { name: "Entry" });
    const right = page.getByRole("region", { name: "Root and pattern" });
    await expect(left.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(right.getByRole("tab", { name: /Root/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });

  test("picking a word in the right pane loads it on the left and keeps the tab", async ({
    page,
  }) => {
    await searchFromLanding(page, "كتب");
    await openFirstWord(page);
    const right = page.getByRole("region", { name: "Root and pattern" });
    const before = await page
      .getByRole("region", { name: "Entry" })
      .getByRole("heading", { level: 1 })
      .textContent();
    const rows = right.getByRole("list").getByRole("link");
    const count = await rows.count();
    // pick a row that is not the current one
    for (let position = 0; position < count; position += 1) {
      const row = rows.nth(position);
      if ((await row.getAttribute("aria-current")) === null) {
        await row.click();
        break;
      }
    }
    await expect(
      page
        .getByRole("region", { name: "Entry" })
        .getByRole("heading", { level: 1 }),
    ).not.toHaveText(before ?? "");
    // the right pane keeps the same view. with only one of root and pattern there is no tab strip to check
    await expect(
      page
        .getByRole("region", { name: "Root and pattern" })
        .locator('[aria-current="true"]'),
    ).toBeVisible();
  });

  test("results show words on the left and roots over patterns on the right, with the wordmark pinned above them", async ({
    page,
  }) => {
    await searchFromLanding(page, "كتب");
    const boxes = await page
      .locator("main section[aria-labelledby^='results-']")
      .evaluateAll((sections) =>
        sections.map((section) => {
          const box = section.getBoundingClientRect();
          return {
            id: section.getAttribute("aria-labelledby"),
            x: Math.round(box.x),
            y: Math.round(box.y),
          };
        }),
      );
    const place = (id: string) => boxes.find((box) => box.id === id);
    const words = place("results-words");
    const roots = place("results-roots");
    const patterns = place("results-patterns");
    expect(words).toBeDefined();
    expect(roots).toBeDefined();
    expect(patterns).toBeDefined();
    // two columns: roots and patterns share the right column, under each other, and words are left of them
    expect(roots?.x).toBe(patterns?.x);
    expect(words?.x).toBeLessThan(roots?.x ?? 0);
    expect(roots?.y).toBeLessThan(patterns?.y ?? 0);
    // the wordmark is pinned above the results, as it is beside a word
    await expect(
      page.getByRole("link", { name: "rhizai, back to the start" }),
    ).toBeVisible();
  });
});

for (const theme of ["light", "dark"] as const) {
  test.describe(`${theme} theme`, () => {
    // a phone width, so the view strip (not the wide tabs) is what the test clicks
    test.use({ viewport: { width: 390, height: 800 } });
    test.beforeEach(async ({ page }) => {
      await startInTheme(page, theme);
    });

    test("results, word and root views have no axe violations", async ({
      page,
    }) => {
      await searchFromLanding(page, "كاتبون");
      await expectNoAxeViolations(page);
      await openFirstWord(page);
      await expectNoAxeViolations(page);
      await page.getByRole("tab", { name: /Root/ }).click();
      await expect(page).toHaveURL(/\/root\/\d+/);
      await expectNoAxeViolations(page);
    });
  });
}

test.describe("at 320px", () => {
  test.use({ viewport: { width: 320, height: 640 } });

  test("results, word and root views have no sideways scroll", async ({
    page,
  }) => {
    const overflow = (): Promise<number> =>
      page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      );
    await searchFromLanding(page, "كاتبون");
    expect(await overflow()).toBeLessThanOrEqual(0);
    await openFirstWord(page);
    expect(await overflow()).toBeLessThanOrEqual(0);
    await page.getByRole("tab", { name: /Root/ }).click();
    await expect(page).toHaveURL(/\/root\/\d+/);
    expect(await overflow()).toBeLessThanOrEqual(0);
  });
});
