import { expect, type Locator, type Page, test } from "@playwright/test";
import { expectNoAxeViolations, gotoSettled, startInTheme } from "./helpers";

const FONT_KEY = "rhizai-arabic-font";
const SIZE_KEY = "rhizai-arabic-size";

/**
 * saves an arabic face and size, the way a choice in settings would, for the next page loads.
 * @param page the page
 * @param font the saved face
 * @param size the saved size
 */
async function startWith(
  page: Page,
  font: "noto" | "amiri",
  size: "standard" | "large" | "larger",
): Promise<void> {
  await page.addInitScript(
    ([fontKey, fontValue, sizeKey, sizeValue]) => {
      window.localStorage.setItem(fontKey, fontValue);
      window.localStorage.setItem(sizeKey, sizeValue);
    },
    [FONT_KEY, font, SIZE_KEY, size] as const,
  );
}

/**
 * opens a word by searching for it and following the result that starts with a meaning.
 * @param page the page
 * @param query what to search for
 * @param meaning the start of the result's meaning
 */
async function openWord(
  page: Page,
  query: string,
  meaning: RegExp,
): Promise<void> {
  await gotoSettled(page, `/search?q=${encodeURIComponent(query)}`);
  await page
    .getByRole("region", { name: /^Words/ })
    .getByRole("link")
    .filter({ hasText: meaning })
    .first()
    .click();
  await expect(page).toHaveURL(/\/word\/\d+/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
}

/**
 * opens the word for "book".
 * @param page the page
 */
async function openBook(page: Page): Promise<void> {
  await openWord(page, "كتاب", /^book/);
}

/**
 * reads an element's computed font size in pixels.
 * @param locator the element
 * @returns the size
 */
async function fontSizeOf(locator: Locator): Promise<number> {
  return locator.evaluate((element) =>
    Number.parseFloat(getComputedStyle(element).fontSize),
  );
}

/**
 * reads an element's computed font family.
 * @param locator the element
 * @returns the family list
 */
async function fontFamilyOf(locator: Locator): Promise<string> {
  return locator.evaluate((element) => getComputedStyle(element).fontFamily);
}

test("choosing amiri and larger in settings applies at once and survives a reload", async ({
  page,
}) => {
  await openBook(page);
  const heading = page.getByRole("heading", { level: 1 }).locator("[lang=ar]");
  expect(await fontSizeOf(heading)).toBe(60);
  expect(await fontFamilyOf(heading)).toContain("Noto Naskh Arabic");

  await page.getByRole("button", { name: "Menu" }).click();
  await page.getByRole("button", { name: "Settings" }).click();
  const dialog = page.getByRole("dialog", { name: "Settings" });
  await dialog.getByRole("button", { name: "Amiri" }).click();
  await dialog.getByRole("button", { name: "Larger" }).click();
  await page.keyboard.press("Escape");

  expect(await fontSizeOf(heading)).toBe(78);
  expect(await fontFamilyOf(heading)).toContain("Amiri");
  // amiri's marks reach far above and below its letters, so its line is taller than naskh's tight one
  const lineHeightRatio: number = await heading.evaluate((element) => {
    const style = getComputedStyle(element);
    return (
      Number.parseFloat(style.lineHeight) / Number.parseFloat(style.fontSize)
    );
  });
  expect(lineHeightRatio).toBeGreaterThanOrEqual(1.8);

  // with no marks to make room for (the bare reading mode) the line goes back to the tight default
  await page.getByRole("button", { name: /^Reading mode/ }).click();
  await page.getByRole("button", { name: /^Reading mode/ }).click();
  await expect(
    page.getByRole("button", { name: "Reading mode: Bare" }),
  ).toBeVisible();
  const bareRatio: number = await heading.evaluate((element) => {
    const style = getComputedStyle(element);
    return (
      Number.parseFloat(style.lineHeight) / Number.parseFloat(style.fontSize)
    );
  });
  expect(bareRatio).toBeLessThan(1.8);
  await page.getByRole("button", { name: /^Reading mode/ }).click();

  await page.reload();
  await expect(page.locator("html")).toHaveAttribute(
    "data-arabic-font",
    "amiri",
  );
  await expect(page.locator("html")).toHaveAttribute(
    "data-arabic-size",
    "larger",
  );
  const reloaded = page.getByRole("heading", { level: 1 }).locator("[lang=ar]");
  expect(await fontSizeOf(reloaded)).toBe(78);
});

test("the preview in settings shows the saved face and size", async ({
  page,
}) => {
  await startWith(page, "amiri", "larger");
  await page.goto("/nowhere");
  await page.getByRole("button", { name: "Menu" }).click();
  await page.getByRole("button", { name: "Settings" }).click();
  const sample = page
    .getByRole("dialog", { name: "Settings" })
    .getByRole("region", { name: "Preview" })
    .locator("[lang=ar]");
  expect(await fontSizeOf(sample)).toBe(78);
  expect(await fontFamilyOf(sample)).toContain("Amiri");
});

test("the first paint already uses a saved choice", async ({ page }) => {
  await startWith(page, "amiri", "large");
  await page.goto("/nowhere");
  // read before the app has started: the attributes come from the inline script alone
  const before = await page.evaluate(() => ({
    font: document.documentElement.getAttribute("data-arabic-font"),
    size: document.documentElement.getAttribute("data-arabic-size"),
  }));
  expect(before).toEqual({ font: "amiri", size: "large" });
});

for (const size of ["standard", "larger"] as const) {
  test(`the search field and the mode button's glyph keep their size at ${size}`, async ({
    page,
  }) => {
    await startWith(page, "amiri", size);
    await openBook(page);
    const field = page.getByRole("searchbox", { name: "Search" });
    const glyph = page.locator("[data-round-button] [lang=ar]").first();
    // they follow the face but never the scale: the same pixels at every size.
    // polled, because the view change can swap the element out mid-read, which reads as NaN or ""
    await expect.poll(() => fontSizeOf(field)).toBe(20);
    await expect.poll(() => fontSizeOf(glyph)).toBe(20);
    await expect.poll(() => fontFamilyOf(glyph)).toContain("Amiri");
  });
}

test.describe("at 320px with amiri and larger", () => {
  test.use({ viewport: { width: 320, height: 640 } });

  test("a word with every row open does not scroll sideways or clip", async ({
    page,
  }) => {
    await startWith(page, "amiri", "larger");
    // son has more meanings, forms and an etymology
    await openWord(page, "ابن", /^son/);
    for (const name of ["More meanings", "Plurals and forms", "Etymology"]) {
      const row = page.getByRole("button", { name });
      await row.click();
      await expect(row).toHaveAttribute("aria-expanded", "true");
    }
    await expect(
      page.getByRole("status").filter({ hasText: "Loading" }),
    ).toHaveCount(0);
    const overflowsSideways: boolean = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth,
    );
    expect(overflowsSideways).toBe(false);
    // the tab strip's arabic is inside its tab, not cut off
    const clipped: boolean = await page
      .locator("[role=tab] [lang=ar]")
      .evaluateAll((elements) =>
        elements.some((element) => {
          const tab = element.closest("[role=tab]");
          return (
            tab !== null &&
            element.scrollWidth > tab.getBoundingClientRect().width
          );
        }),
      );
    expect(clipped).toBe(false);
  });
});

for (const theme of ["light", "dark"] as const) {
  test(`has no axe violations in the ${theme} theme with amiri and larger`, async ({
    page,
  }) => {
    await startInTheme(page, theme);
    await startWith(page, "amiri", "larger");
    await openBook(page);
    await expectNoAxeViolations(page);
  });
}
