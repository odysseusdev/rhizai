import { expect, type Page, test } from "@playwright/test";
import { gotoSettled } from "./helpers";

/**
 * starts recording the names of the css animations that play on view transition pseudo elements.
 * @param page the page
 */
async function recordSlides(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const names: string[] = [];
    Object.assign(window, { slideNames: names });
    const original = document.startViewTransition.bind(document);
    document.startViewTransition = (callback) => {
      const transition = original(callback);
      void transition.ready.then(() => {
        for (const animation of document.getAnimations()) {
          if (animation instanceof CSSAnimation) {
            names.push(animation.animationName);
            const target =
              (animation.effect as KeyframeEffect).pseudoElement ?? "";
            if (target.includes("view-strip")) {
              names.push(`strip:${animation.animationName}`);
            }
          }
        }
      });
      return transition;
    };
  });
}

/**
 * the slide animation names recorded so far.
 * @param page the page
 * @returns the names
 */
async function slidesPlayed(page: Page): Promise<string[]> {
  return page.evaluate(
    () => (window as unknown as { slideNames: string[] }).slideNames,
  );
}

/**
 * opens the first word for a search that has a root.
 * @param page the page
 */
async function openWordWithRoot(page: Page): Promise<void> {
  await gotoSettled(page, `/search?q=${encodeURIComponent("كاتبون")}`);
  await page
    .getByRole("region", { name: /^Words/ })
    .getByRole("link")
    .first()
    .click();
  await expect(page).toHaveURL(/\/word\/\d+/);
}

test.describe("slide between views on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("the root and pattern chips on a word slide forward like the tabs do", async ({
    page,
  }) => {
    await recordSlides(page);
    await openWordWithRoot(page);
    await page.evaluate(() => {
      (window as unknown as { slideNames: string[] }).slideNames.length = 0;
    });
    await page.getByRole("link", { name: /^Root/ }).click();
    await expect(page).toHaveURL(/\/root\/\d+/);
    await expect
      .poll(() => slidesPlayed(page))
      .toContain("slide-in-from-trailing");
  });

  test("a word picked from a root's list slides back from the leading side", async ({
    page,
  }) => {
    await recordSlides(page);
    await openWordWithRoot(page);
    await page.getByRole("tab", { name: /Root/ }).click();
    await expect(page).toHaveURL(/\/root\/\d+/);
    await page.evaluate(() => {
      (window as unknown as { slideNames: string[] }).slideNames.length = 0;
    });
    await page.locator("main a[href^='/word/']").first().click();
    await expect(page).toHaveURL(/\/word\/\d+/);
    await expect
      .poll(() => slidesPlayed(page))
      .toContain("slide-in-from-leading");
  });

  test("forward slides in from the trailing side, back from the leading side", async ({
    page,
  }) => {
    await recordSlides(page);
    await openWordWithRoot(page);
    await page.evaluate(() => {
      (window as unknown as { slideNames: string[] }).slideNames.length = 0;
    });
    await page.getByRole("tab", { name: /Root/ }).click();
    await expect(page).toHaveURL(/\/root\/\d+/);
    await expect
      .poll(() => slidesPlayed(page))
      .toContain("slide-in-from-trailing");
    // the strip is its own group, so it never takes a slide
    expect(
      (await slidesPlayed(page)).filter((name) =>
        name.startsWith("strip:slide"),
      ),
    ).toEqual([]);

    await page.evaluate(() => {
      (window as unknown as { slideNames: string[] }).slideNames.length = 0;
    });
    await page.getByRole("tab", { name: /Word/ }).click();
    await expect(page).toHaveURL(/\/word\/\d+/);
    await expect
      .poll(() => slidesPlayed(page))
      .toContain("slide-in-from-leading");
  });

  test("opening a result does not slide", async ({ page }) => {
    await recordSlides(page);
    await openWordWithRoot(page);
    expect(await slidesPlayed(page)).not.toContain("slide-in-from-trailing");
  });

  test("reduced motion changes the view with no slide", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await recordSlides(page);
    await openWordWithRoot(page);
    await page.getByRole("tab", { name: /Root/ }).click();
    await expect(page).toHaveURL(/\/root\/\d+/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(await slidesPlayed(page)).not.toContain("slide-in-from-trailing");
  });
});

test.describe("slide on a wide screen", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test("only the right pane slides", async ({ page }) => {
    await recordSlides(page);
    await openWordWithRoot(page);
    const right = page.getByRole("region", { name: "Root and pattern" });
    // wait for the tabs to render before asking whether there is a pattern one
    await expect(right.getByRole("tab", { name: /Root/ })).toBeVisible();
    const pattern = right.getByRole("tab", { name: /Pattern/ });
    test.skip((await pattern.count()) === 0, "this word has no pattern tab");
    await page.evaluate(() => {
      (window as unknown as { slideNames: string[] }).slideNames.length = 0;
    });
    await pattern.click();
    await expect(page).toHaveURL(/tab=pattern/);
    await expect
      .poll(() => slidesPlayed(page))
      .toContain("slide-in-from-trailing");
    // the slide is clipped to its pane, so it stays behind the divider. the group is read while the slide plays.
    await page.evaluate(() => {
      (window as unknown as { slideNames: string[] }).slideNames.length = 0;
    });
    await right.getByRole("tab", { name: /Root/ }).click();
    const overflow: string | undefined = await page.evaluate(() => {
      const slide = document
        .getAnimations()
        .map((animation) => (animation.effect as KeyframeEffect).pseudoElement)
        .find((pseudo) => pseudo?.startsWith("::view-transition-new(_"));
      return slide === undefined || slide === null
        ? undefined
        : getComputedStyle(
            document.documentElement,
            slide.replace("-new(", "-group("),
          ).overflow;
    });
    expect(overflow).toBe("clip");
    // the word pane keeps its heading
    await expect(
      page
        .getByRole("region", { name: "Entry" })
        .getByRole("heading", { level: 1 }),
    ).toBeVisible();
  });
});

test.describe("word pane on a wide screen", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test("an open detail row stays open when the right tab changes", async ({
    page,
  }) => {
    await gotoSettled(page, `/search?q=${encodeURIComponent("أبار")}`);
    await page
      .getByRole("region", { name: /^Words/ })
      .getByRole("link")
      .filter({ hasText: /^needle/ })
      .first()
      .click();
    const left = page.getByRole("region", { name: "Entry" });
    const row = left.getByRole("button", { name: "Plurals and forms" });
    await row.click();
    await expect(row).toHaveAttribute("aria-expanded", "true");

    const right = page.getByRole("region", { name: "Root and pattern" });
    await expect(right.getByRole("tab", { name: /Root/ })).toBeVisible();
    await right.getByRole("tab", { name: /Pattern/ }).click();
    await expect(page).toHaveURL(/tab=pattern/);
    await expect(row).toHaveAttribute("aria-expanded", "true");
  });
});

test.describe("word pane after opening a root on a wide screen", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test("an open detail row stays open when the right tab changes", async ({
    page,
  }) => {
    await gotoSettled(page, `/search?q=${encodeURIComponent("كتب")}`);
    await page
      .getByRole("region", { name: /^Roots/ })
      .getByRole("link")
      .first()
      .click();
    await expect(page).toHaveURL(/\/root\/\d+/);
    const left = page.getByRole("region", { name: "Entry" });
    const row = left.locator("button[aria-expanded]").first();
    await row.click();
    await expect(row).toHaveAttribute("aria-expanded", "true");
    const name: string = (await row.textContent()) ?? "";

    const right = page.getByRole("region", { name: "Root and pattern" });
    await right.getByRole("tab", { name: /Pattern/ }).click();
    await expect(page).toHaveURL(/\/word\/\d+/);
    await expect(
      left.getByRole("button", { name, exact: true }),
    ).toHaveAttribute("aria-expanded", "true");
  });
});
