import { expect, test } from "@playwright/test";
import { expectNoAxeViolations } from "./helpers";

// any unknown address shows the frame, which has the bottom bar
const FRAME_PATH = "/nowhere";

test("the reading mode cycles and survives a reload", async ({ page }) => {
  await page.goto(FRAME_PATH);
  const live = page.getByRole("status");

  await page.getByRole("button", { name: "Reading mode: Full" }).click();
  await expect(live).toHaveText("Reading mode: Vowels");
  await page.getByRole("button", { name: "Reading mode: Vowels" }).click();
  await expect(
    page.getByRole("button", { name: "Reading mode: Bare" }),
  ).toBeVisible();

  await page.reload();
  await expect(
    page.getByRole("button", { name: "Reading mode: Bare" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Reading mode: Bare" }).click();
  await expect(
    page.getByRole("button", { name: "Reading mode: Full" }),
  ).toBeVisible();
});

test("the button is a 44px target and passes axe in each mode", async ({
  page,
}) => {
  await page.goto(FRAME_PATH);
  for (const name of [
    "Reading mode: Full",
    "Reading mode: Vowels",
    "Reading mode: Bare",
  ]) {
    const button = page.getByRole("button", { name });
    const box = await button.boundingBox();
    expect(box?.width).toBeGreaterThanOrEqual(44);
    expect(box?.height).toBeGreaterThanOrEqual(44);
    await expectNoAxeViolations(page);
    await button.click();
  }
});
