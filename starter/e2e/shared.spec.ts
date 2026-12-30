import { expect, test } from "@playwright/test";
import { expectAccessible, testPages } from "./checks";

testPages(["/style-guide", "/no-such-page"]);

test("the modal closes with Escape and gives focus back", async ({ page }) => {
  await page.goto("/style-guide");
  const opener = page.getByRole("button", { name: "Open modal" });
  await opener.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByRole("button", { name: "Keep page" })).toBeFocused();
  await expectAccessible(page);

  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(opener).toBeFocused();

  await opener.click();
  await page.mouse.click(5, 5);
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("a toast confirms an action", async ({ page }) => {
  await page.goto("/style-guide");
  await page.getByRole("button", { name: "Show toast" }).click();
  await expect(page.getByText("Changes saved")).toBeVisible();
});

test("pages are sent with security headers", async ({ request }) => {
  const headers = (await request.get("/")).headers();
  expect(headers["content-security-policy"]).toContain(
    "frame-ancestors 'none'",
  );
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["x-powered-by"]).toBeUndefined();
});
