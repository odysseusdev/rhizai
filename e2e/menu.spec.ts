import { readFileSync } from "node:fs";
import { expect, type Locator, type Page, test } from "@playwright/test";
import { expectNoAxeViolations, pressAndSettle, startInTheme } from "./helpers";

// any unknown address shows the frame, which has the bottom bar
const FRAME_PATH = "/nowhere";

const manifest: { dataVersion: string } = JSON.parse(
  readFileSync(
    new URL("../data/generated/manifest.json", import.meta.url),
    "utf8",
  ),
);

const appVersion: string = (
  JSON.parse(
    readFileSync(new URL("../package.json", import.meta.url), "utf8"),
  ) as { version: string }
).version; // JSON.parse returns any, and package.json always has a version

/** @returns whether focus is inside the open dialog */
const focusIsInDialog = (page: Page): Promise<boolean> =>
  page.evaluate(
    () => document.activeElement?.closest('[role="dialog"]') != null,
  );

/**
 * opens the menu and picks an item.
 * @param page the page
 * @param item the item's name
 */
async function chooseMenuItem(page: Page, item: string): Promise<void> {
  await page.getByRole("button", { name: "Menu" }).click();
  await page.getByRole("button", { name: item }).click();
}

/**
 * opens the settings modal from the menu and returns it.
 * @param page the page
 * @returns the settings dialog
 */
async function openSettings(page: Page): Promise<Locator> {
  await chooseMenuItem(page, "Settings");
  const dialog = page.getByRole("dialog", { name: "Settings" });
  await expect(dialog).toBeVisible();
  return dialog;
}

test("the menu opens above its button, takes focus, and gives it back on escape", async ({
  page,
}) => {
  await page.goto(FRAME_PATH);
  const menuButton = page.getByRole("button", { name: "Menu" });
  await menuButton.click();
  const popover = page.locator('[data-slot="popover-content"]');
  await expect(popover).toBeVisible();
  const popoverBox = await popover.boundingBox();
  const buttonBox = await menuButton.boundingBox();
  expect((popoverBox?.y ?? 0) + (popoverBox?.height ?? 0)).toBeLessThanOrEqual(
    buttonBox?.y ?? 0,
  );
  expect(
    await page.evaluate(
      () =>
        document.activeElement?.closest('[data-slot="popover-content"]') !=
        null,
    ),
  ).toBe(true);
  await page.keyboard.press("Escape");
  await expect(popover).toBeHidden();
  await expect(menuButton).toBeFocused();
});

test.describe("on a device set to dark", () => {
  test.use({ colorScheme: "dark" });

  test("first visit is light, and the browser theme colour matches", async ({
    page,
  }) => {
    await page.goto(FRAME_PATH);
    await expect(page.locator("html")).not.toHaveClass(/dark/);
    const colour = page.locator('meta[name="theme-color"]');
    await expect(colour).toHaveAttribute("content", "#FAFAF8");
    const dialog = await openSettings(page);
    await expect(dialog.getByRole("button", { name: "Light" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    await dialog.getByRole("button", { name: "Dark" }).click();
    await expect(page.locator("html")).toHaveClass(/dark/);
    await expect(colour).toHaveAttribute("content", "#1C1A17");
  });

  test("system follows the device and survives a reload", async ({ page }) => {
    await page.goto(FRAME_PATH);
    const dialog = await openSettings(page);
    await dialog.getByRole("button", { name: "System" }).click();
    await expect(page.locator("html")).toHaveClass(/dark/);
    await page.reload();
    await expect(page.locator("html")).toHaveClass(/dark/);
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute(
      "content",
      "#1C1A17",
    );
  });
});

test("the chosen theme survives a reload", async ({ page }) => {
  await page.goto(FRAME_PATH);
  const dialog = await openSettings(page);
  await dialog.getByRole("button", { name: "Dark" }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/dark/);
  const reopened = await openSettings(page);
  await expect(reopened.getByRole("button", { name: "Dark" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

test("the reading mode in settings is the bottom bar button's mode", async ({
  page,
}) => {
  await page.goto(FRAME_PATH);
  const dialog = await openSettings(page);
  await dialog.getByRole("button", { name: "Bare" }).click();
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("button", { name: "Reading mode: Bare" }),
  ).toBeVisible();
});

for (const [name, viewport] of [
  ["a phone", { width: 390, height: 844 }],
  ["320px wide", { width: 320, height: 640 }],
  ["a short screen", { width: 390, height: 360 }],
] as const) {
  test.describe(name, () => {
    test.use({ viewport });

    for (const item of [
      "Settings",
      "About",
      "Support",
      "Attributions & licence",
    ]) {
      test(`${item} stays on the screen and does not scroll sideways`, async ({
        page,
      }) => {
        await page.goto(FRAME_PATH);
        await chooseMenuItem(page, item);
        const dialog = page.getByRole("dialog");
        await expect(dialog).toBeVisible();
        const box = await dialog.boundingBox();
        expect(box?.y ?? -1).toBeGreaterThanOrEqual(0);
        expect((box?.y ?? 0) + (box?.height ?? 0)).toBeLessThanOrEqual(
          viewport.height,
        );
        expect(box?.x ?? -1).toBeGreaterThanOrEqual(0);
        expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(
          viewport.width,
        );
        const overflowsSideways: boolean = await dialog.evaluate(
          (element) => element.scrollWidth > element.clientWidth,
        );
        expect(overflowsSideways).toBe(false);
      });
    }
  });
}

test("menu to about shows the data version and the app version", async ({
  page,
}) => {
  await page.goto(FRAME_PATH);
  await chooseMenuItem(page, "about");
  const dialog = page.getByRole("dialog", { name: "About" });
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText(manifest.dataVersion);
  await expect(dialog).toContainText(`v${appVersion}`);
  await expect(dialog).toContainText(
    "Dictionary content by Wiktionary contributors",
  );
});

for (const way of ["close button", "escape", "scrim tap"] as const) {
  test(`about closes with ${way} and focus goes back to the menu button`, async ({
    page,
  }) => {
    await page.goto(FRAME_PATH);
    await chooseMenuItem(page, "about");
    const dialog = page.getByRole("dialog", { name: "About" });
    await expect(dialog).toBeVisible();
    if (way === "close button") {
      await dialog.getByRole("button", { name: "Close" }).click();
    } else if (way === "escape") {
      await page.keyboard.press("Escape");
    } else {
      // the top-left corner is on the scrim, outside the centred card
      await page.mouse.click(2, 2);
    }
    await expect(dialog).toBeHidden();
    await expect(page.getByRole("button", { name: "Menu" })).toBeFocused();
  });
}

test("a modal traps focus", async ({ page }) => {
  await page.goto(FRAME_PATH);
  await chooseMenuItem(page, "attributions & licence");
  await expect(
    page.getByRole("dialog", { name: "Attributions & licence" }),
  ).toBeVisible();
  for (let press = 0; press < 10; press += 1) {
    await pressAndSettle(page, "Tab");
    expect(await focusIsInDialog(page)).toBe(true);
  }
  for (let press = 0; press < 10; press += 1) {
    await pressAndSettle(page, "Shift+Tab");
    expect(await focusIsInDialog(page)).toBe(true);
  }
});

for (const theme of ["light", "dark"] as const) {
  test.describe(`axe in ${theme}`, () => {
    test.beforeEach(async ({ page }) => {
      await startInTheme(page, theme);
      await page.goto(FRAME_PATH);
    });

    test("open menu", async ({ page }) => {
      await page.getByRole("button", { name: "Menu" }).click();
      await expect(page.locator('[data-slot="popover-content"]')).toBeVisible();
      await expectNoAxeViolations(page);
    });

    test("about modal", async ({ page }) => {
      await chooseMenuItem(page, "about");
      await expect(page.getByRole("dialog", { name: "About" })).toBeVisible();
      await expectNoAxeViolations(page);
    });

    test("settings modal", async ({ page }) => {
      await openSettings(page);
      await expectNoAxeViolations(page);
    });

    test("support modal", async ({ page }) => {
      await chooseMenuItem(page, "Support");
      await expect(
        page.getByRole("dialog", { name: "Support rhizai" }),
      ).toBeVisible();
      await expectNoAxeViolations(page);
    });

    test("attributions modal", async ({ page }) => {
      await chooseMenuItem(page, "attributions & licence");
      await expect(
        page.getByRole("dialog", { name: "Attributions & licence" }),
      ).toBeVisible();
      await expectNoAxeViolations(page);
    });
  });
}
