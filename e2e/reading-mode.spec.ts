import { expect, test } from "@playwright/test";
import { expectNoAxeViolations } from "./helpers";

// any unknown address shows the frame, which has the bottom bar
const FRAME_PATH = "/nowhere";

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
