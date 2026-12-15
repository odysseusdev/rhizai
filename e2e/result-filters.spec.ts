import { expect, test } from "@playwright/test";
import { expectNoAxeViolations, gotoSettled, startInTheme } from "./helpers";

/** the rows listed in the Words group */
const wordRows = (page: import("@playwright/test").Page) =>
  page.getByRole("region", { name: /^Words/ }).getByRole("listitem");

test("a few words by default, a chip for more, Show more, and the filter survives a reload", async ({
  page,
}) => {
  await gotoSettled(page, "/search?q=write");
  await expect(wordRows(page)).toHaveCount(5);

  await page.getByRole("button", { name: /^Words/ }).click();
  await expect(page).toHaveURL(/filter=words/);
  await expect(wordRows(page)).toHaveCount(25);
  await expect(page.getByRole("region", { name: /^Roots/ })).toHaveCount(0);

  await page.getByRole("button", { name: /^Show \d+ more/ }).click();
  // the real data has fewer than 50 words for this search, so the second page is whatever is left
  await expect.poll(() => wordRows(page).count()).toBeGreaterThan(25);
  // the real data has no third page, so the button has gone and focus moved to a new row instead of being lost
  await expect(
    page.getByRole("button", { name: /^Show \d+ more/ }),
  ).toHaveCount(0);
  await expect(
    page
      .getByRole("region", { name: /^Words/ })
      .getByRole("link")
      .nth(25),
  ).toBeFocused();

  await page.reload();
  await expect(page.getByRole("button", { name: /^Words/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(wordRows(page)).toHaveCount(25);
});

test("on a wide screen a column of All has its own Show more, and on a phone it does not", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await gotoSettled(page, "/search?q=write");
  await expect(wordRows(page)).toHaveCount(5);
  await page.getByRole("button", { name: "Show 10 more" }).click();
  await expect(wordRows(page)).toHaveCount(15);
  await expect(page.getByRole("button", { name: /^All/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  await page.setViewportSize({ width: 390, height: 800 });
  await gotoSettled(page, "/search?q=write");
  await expect(wordRows(page)).toHaveCount(5);
  await expect(
    page.getByRole("button", { name: /^Show \d+ more/ }),
  ).toBeHidden();
});

test("typing another search goes back to All", async ({ page }) => {
  await gotoSettled(page, "/search?q=write&filter=words");
  const pill = page.getByRole("searchbox", { name: "Search" });
  await pill.click();
  await page.keyboard.type("r");
  await expect(page.getByRole("button", { name: /^All/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page).not.toHaveURL(/filter=/);
});

for (const width of [320, 360, 375, 390] as const) {
  for (const query of ["write", "a"] as const) {
    test(`the chips fit on one row at ${width}px with no scroll, searching "${query}"`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 });
      await gotoSettled(page, `/search?q=${query}`);
      const chips = page.getByRole("group", { name: "Filter results" });
      await expect(chips).toBeVisible();
      const fits: boolean = await chips.evaluate(
        (row: HTMLElement) => row.scrollWidth <= row.clientWidth,
      );
      expect(fits).toBe(true);
      const tops: number[] = await chips
        .getByRole("button")
        .evaluateAll((buttons: HTMLElement[]) =>
          buttons.map((button) =>
            Math.round(button.getBoundingClientRect().top),
          ),
        );
      expect(new Set(tops).size).toBe(1);
    });
  }
}

for (const width of [320, 1280] as const) {
  for (const theme of ["light", "dark"] as const) {
    test(`chips and a picked list at ${width}px in ${theme}: no sideways scroll, no axe violations`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 });
      await startInTheme(page, theme);
      await gotoSettled(page, "/search?q=write&filter=words");
      await expect(
        page.getByRole("group", { name: "Filter results" }),
      ).toBeVisible();
      expect(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth <=
            document.documentElement.clientWidth,
        ),
      ).toBe(true);
      await expectNoAxeViolations(page);
    });
  }
}
