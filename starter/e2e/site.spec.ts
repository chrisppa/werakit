import { expect, test } from "@playwright/test";
import { expectAccessible, testPages } from "./checks";

testPages(["/", "/about", "/contact"]);

test("the menu opens a page and marks it as current", async ({
  page,
  isMobile,
}) => {
  await page.goto("/contact");
  const menu = page.getByRole("button", { name: "Menu" });
  if (isMobile) await menu.click();

  const nav = page.getByRole("navigation", { name: "Main" });
  await nav.getByRole("link", { name: "About" }).click();
  await expect(page).toHaveURL("/about");

  if (isMobile) {
    await expect(menu).toHaveAttribute("aria-expanded", "false");
    await menu.click();
    await expectAccessible(page);
  }
  await expect(nav.getByRole("link", { name: "About" })).toHaveAttribute(
    "aria-current",
    "page",
  );
});

test("the contact form explains a mistake", async ({ page }) => {
  await page.goto("/contact");
  await page.getByLabel("Name").fill("Ada");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByLabel("Email")).toBeFocused();
  await expect(page.getByLabel("Name")).toHaveValue("Ada");
  await expectAccessible(page);
});
