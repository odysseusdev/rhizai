import { expect, test } from "@playwright/test";
import { gotoSettled } from "./helpers";

test.use({ viewport: { width: 390, height: 844 } });

test("typing while the results crossfade loses no letter", async ({ page }) => {
  // paced around the 200ms settle delay, so the results change (and crossfade) in the middle of typing
  for (const delay of [180, 200, 215, 240]) {
    await gotoSettled(page, `/search?q=${encodeURIComponent("ك")}`);
    const pill = page.getByRole("searchbox", { name: "Search" });
    await pill.click();
    await page.keyboard.press("End");
    const text = "تابكاتبونيكتب";
    await page.keyboard.type(text, { delay });
    await expect(pill).toHaveValue(`ك${text}`);
    await expect(pill).toBeFocused();
    await expect
      .poll(() =>
        decodeURIComponent(new URL(page.url()).searchParams.get("q") ?? ""),
      )
      .toBe(`ك${text}`);
  }
});
