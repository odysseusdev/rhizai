import { expect, test } from "@playwright/test";
import { gotoSettled } from "./helpers";

test("the landing placeholder is not clipped at 320px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await gotoSettled(page, "/");
  const fits: boolean = await page
    .getByRole("searchbox", { name: "Search" })
    .evaluate((input: HTMLInputElement) => {
      const style: CSSStyleDeclaration = getComputedStyle(input);
      const probe: HTMLSpanElement = document.createElement("span");
      probe.style.font = style.font;
      probe.style.whiteSpace = "nowrap";
      probe.style.position = "absolute";
      probe.textContent = input.placeholder;
      document.body.append(probe);
      const textWidth: number = probe.getBoundingClientRect().width;
      probe.remove();
      const room: number =
        input.clientWidth -
        Number.parseFloat(style.paddingLeft) -
        Number.parseFloat(style.paddingRight);
      return textWidth <= room;
    });
  expect(fits).toBe(true);
});

test("typing on landing opens results and keeps focus in the pill", async ({
  page,
}) => {
  await gotoSettled(page, "/");
  const pill = page.getByRole("searchbox", { name: "Search" });
  await pill.click();
  await page.keyboard.type("كتب");
  await expect(
    page.getByRole("status").filter({ hasText: /results? for/ }),
  ).toBeVisible();
  await expect(pill).toBeFocused();
  await expect(pill).toHaveValue("كتب");
  await expect(page).toHaveURL(/\/search\?q=/);
  await expect(
    page
      .getByRole("region", { name: /^Words/ })
      .getByRole("listitem")
      .first(),
  ).toBeVisible();
});
