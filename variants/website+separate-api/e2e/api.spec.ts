import { expect, test, type Page } from "@playwright/test";

async function send(page: Page, message: string) {
  await page.goto("/contact");
  await page.getByLabel("Name").fill("Ada");
  await page.getByLabel("Email").fill("ada@example.com");
  await page.getByLabel("Message").fill(message);
  await page.getByRole("button", { name: "Send message" }).click();
}

test("a contact message reaches the API", async ({ page }) => {
  await send(page, "Hello");
  await expect(page.getByText("Your message was sent.")).toBeVisible();
});

test("a failure is explained and the message is kept", async ({ page }) => {
  await send(page, "fail");
  await expect(page.getByText(/was not sent/)).toBeVisible();
  await expect(page.getByLabel("Message")).toHaveValue("fail");
});
