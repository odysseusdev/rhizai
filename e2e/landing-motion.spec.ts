import { expect, test } from "@playwright/test";
import { gotoSettled } from "./helpers";

/**
 * records what the app animates with the Web Animations API, by a short description of each element.
 * @param page the page
 */
async function recordAnimate(
  page: import("@playwright/test").Page,
): Promise<void> {
  await page.addInitScript(() => {
    const log: string[] = [];
    Object.assign(window, { animated: log });
    const original = Element.prototype.animate;
    Element.prototype.animate = function (
      this: Element,
      ...args: Parameters<Element["animate"]>
    ) {
      const kind: string = this.matches("search")
        ? "pill"
        : this.matches("[data-round-button]")
          ? "round-button"
          : this.getAttribute("aria-hidden") === "true"
            ? "landing-ghost"
            : this.tagName;
      log.push(kind);
      return original.apply(this, args);
    };
  });
}

/**
 * what has been animated so far.
 * @param page the page
 * @returns the descriptions
 */
async function animated(
  page: import("@playwright/test").Page,
): Promise<string[]> {
  return page.evaluate(
    () => (window as unknown as { animated: string[] }).animated,
  );
}

test.describe("first search on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("the pill moves, the landing text fades and the round buttons scale in", async ({
    page,
  }) => {
    await recordAnimate(page);
    await gotoSettled(page, "/");
    await page.getByRole("searchbox", { name: "Search" }).fill("ك");
    await expect(page.getByRole("button", { name: "Menu" })).toBeVisible();
    await expect
      .poll(() => animated(page))
      .toEqual(
        expect.arrayContaining(["landing-ghost", "pill", "round-button"]),
      );
    // the copy of the landing text goes once it has faded
    await expect(page.locator("body > [aria-hidden='true']")).toHaveCount(0);
  });

  test("a second letter does not animate again", async ({ page }) => {
    await recordAnimate(page);
    await gotoSettled(page, "/");
    const pill = page.getByRole("searchbox", { name: "Search" });
    await pill.fill("ك");
    await expect(page.getByRole("button", { name: "Menu" })).toBeVisible();
    await page.waitForTimeout(500);
    const before: number = (await animated(page)).length;
    await pill.pressSequentially("ت");
    await expect(pill).toHaveValue("كت");
    await page.waitForTimeout(500);
    // the results crossfade on the page root is separate. the pill, buttons and landing text do not play again.
    expect(
      (await animated(page)).slice(before).filter((kind) => kind !== "HTML"),
    ).toEqual([]);
  });

  // one test per word, not one loop over all four. twenty page loads in a single test was close to the 30s limit on a slow ci runner,
  // and the timeout then landed on whichever click was running. each word gets its own budget and a failure names the word.
  for (const text of ["كتاب", "writer", "كاتبون", "daughter"]) {
    test(`fast typing through the transition loses no letter, and keeps focus (${text})`, async ({
      page,
    }) => {
      for (let run = 0; run < 5; run++) {
        await gotoSettled(page, "/");
        const pill = page.getByRole("searchbox", { name: "Search" });
        await pill.click();
        // no delay between keys, so letters arrive while the animation plays
        await page.keyboard.type(text, { delay: 0 });
        await expect(pill).toHaveValue(text);
        await expect(pill).toBeFocused();
        await expect(page).toHaveURL(/\/search\?q=/);
        expect(
          await pill.evaluate((input: HTMLInputElement) => [
            input.selectionStart,
            input.selectionEnd,
          ]),
        ).toEqual([text.length, text.length]);
        // and what the address says matches, so nothing was lost on the way
        expect(
          decodeURIComponent(new URL(page.url()).searchParams.get("q") ?? ""),
        ).toBe(text);
      }
    });
  }

  test("reduced motion moves to the results with no animation", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await recordAnimate(page);
    await gotoSettled(page, "/");
    const pill = page.getByRole("searchbox", { name: "Search" });
    await pill.click();
    await page.keyboard.type("كتاب", { delay: 0 });
    await expect(pill).toHaveValue("كتاب");
    await expect(page.getByRole("button", { name: "Menu" })).toBeVisible();
    expect(await animated(page)).toEqual([]);
  });
});
