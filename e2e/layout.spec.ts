import { expect, type Page, test } from "@playwright/test";
import { expectNoAxeViolations, gotoSettled, startInTheme } from "./helpers";

/** a phone at its narrowest and a wide screen, so both layouts are checked */
const WIDTHS = [320, 1280] as const;
const THEMES = ["light", "dark"] as const;

// any unknown address shows the frame, which has the bottom bar
const FRAME_PATH = "/nowhere";

type Screen = {
  name: string;
  open: (page: Page) => Promise<void>;
};

/**
 * searches and opens the first word, which has a root.
 * @param page the page
 */
async function openWord(page: Page): Promise<void> {
  await gotoSettled(page, `/search?q=${encodeURIComponent("كاتبون")}`);
  await page
    .getByRole("region", { name: /^Words/ })
    .getByRole("link")
    .first()
    .click();
  await expect(page).toHaveURL(/\/word\/\d+/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
}

/** the main screens. states unique to one feature are checked in that feature's spec */
const SCREENS: Screen[] = [
  {
    name: "landing",
    open: async (page) => {
      await gotoSettled(page, "/");
      await expect(
        page.getByRole("heading", { level: 1, name: "rhizai" }),
      ).toBeVisible();
    },
  },
  {
    name: "frame",
    open: async (page) => {
      await gotoSettled(page, FRAME_PATH);
      await expect(
        page.getByRole("button", { name: /^Reading mode:/ }),
      ).toBeVisible();
    },
  },
  {
    name: "results",
    open: async (page) => {
      await gotoSettled(page, `/search?q=${encodeURIComponent("كتب")}`);
      await expect(
        page.getByRole("status").filter({ hasText: /results? for/ }),
      ).toBeVisible();
    },
  },
  {
    name: "entry with the sticky strip",
    open: async (page) => {
      await openWord(page);
      await expect(page.getByRole("tab", { name: /Root/ })).toBeVisible();
    },
  },
  {
    name: "root view",
    open: async (page) => {
      await openWord(page);
      await page.getByRole("tab", { name: /Root/ }).click();
      await expect(page.getByRole("tab", { name: /Root/ })).toHaveAttribute(
        "aria-selected",
        "true",
      );
    },
  },
];

for (const width of WIDTHS) {
  for (const theme of THEMES) {
    for (const screen of SCREENS) {
      test(`${screen.name} at ${width}px in ${theme}: no sideways scroll, no axe violations`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height: 800 });
        await startInTheme(page, theme);
        await screen.open(page);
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
}
