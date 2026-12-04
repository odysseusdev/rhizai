import { expect, test } from "@playwright/test";
import { expectNoAxeViolations, gotoSettled, startInTheme } from "./helpers";

test("landing is centred as one group with no bar buttons", async ({
  page,
}) => {
  await gotoSettled(page, "/");
  const heading = page.getByRole("heading", { level: 1, name: "rhizai" });
  const pill = page.getByRole("searchbox", { name: "Search" });
  await expect(heading).toBeVisible();
  await expect(page.getByRole("button", { name: "Menu" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Reading mode" })).toHaveCount(
    0,
  );

  const viewport = page.viewportSize();
  const headingBox = await heading.boundingBox();
  const pillBox = await pill.boundingBox();
  if (viewport === null || headingBox === null || pillBox === null) {
    throw new Error("could not measure the landing group");
  }
  const groupMiddleY = (headingBox.y + pillBox.y + pillBox.height) / 2;
  expect(Math.abs(groupMiddleY - viewport.height / 2)).toBeLessThan(40);
  expect(
    Math.abs(headingBox.x + headingBox.width / 2 - viewport.width / 2),
  ).toBeLessThan(2);
});

test("landing pill is not full width", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto("/");
  const pillBox = await page
    .getByRole("searchbox", { name: "Search" })
    .boundingBox();
  expect(pillBox?.width ?? 0).toBeLessThan(600);
});

for (const theme of ["light", "dark"] as const) {
  test(`landing has no axe violations in ${theme}`, async ({ page }) => {
    await startInTheme(page, theme);
    await page.goto("/");
    await expect(page.locator("html")).toHaveClass(
      theme === "dark" ? /dark/ : /^$/,
    );
    await expectNoAxeViolations(page);
  });
}
