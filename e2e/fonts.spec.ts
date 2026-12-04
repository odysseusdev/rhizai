import { expect, test } from "@playwright/test";

test("every request stays on the app's own origin and the three fonts load from it", async ({
  page,
  baseURL,
}) => {
  const origin: string = new URL(baseURL ?? "http://localhost").origin;
  const outsideRequests: string[] = [];
  page.on("request", (request) => {
    if (
      !request.url().startsWith(origin) &&
      !request.url().startsWith("data:")
    ) {
      outsideRequests.push(request.url());
    }
  });
  await page.goto("/nowhere");
  const loadedFamilies: string[] = await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts]
      .filter((font) => font.status === "loaded")
      .map((font) => font.family.replaceAll('"', ""));
  });
  expect(outsideRequests).toEqual([]);
  expect(loadedFamilies).toEqual(
    expect.arrayContaining(["Aref Ruqaa", "Inter", "Noto Naskh Arabic"]),
  );
});
