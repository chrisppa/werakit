import { expect, test } from "@playwright/test";
import { expectAccessible } from "./checks";

test("a failing API shows an error page with a way to retry", async ({
  page,
}) => {
  await page.goto("/tasks?search=fail");
  await expect(
    page.getByRole("heading", { name: "This page didn't load" }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Try again" })).toBeVisible();
  await expectAccessible(page);
});
