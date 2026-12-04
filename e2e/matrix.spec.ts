import { expect, test } from "@playwright/test";
import { expectNoAxeViolations, gotoSettled, startInTheme } from "./helpers";

const WIDTHS = [320, 390, 1280] as const;
const THEMES = ["light", "dark"] as const;
const MODES = ["full", "vowels", "bare"] as const;

// any unknown address shows the frame, which has the bottom bar
const FRAME_PATH = "/nowhere";

for (const width of WIDTHS) {
  for (const theme of THEMES) {
    test(`landing at ${width}px in ${theme}: no sideways scroll, no axe violations`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 });
      await startInTheme(page, theme);
      await gotoSettled(page, "/");
      expect(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth <=
            document.documentElement.clientWidth,
        ),
      ).toBe(true);
      await expectNoAxeViolations(page);
    });

    for (const mode of MODES) {
      test(`frame at ${width}px in ${theme}, ${mode} reading mode: no sideways scroll, no axe violations`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height: 800 });
        await startInTheme(page, theme);
        await page.addInitScript(
          (value) => window.localStorage.setItem("rhizai-reading-mode", value),
          mode,
        );
        await gotoSettled(page, FRAME_PATH);
        await expect(
          page.getByRole("button", { name: /^Reading mode:/ }),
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
}
