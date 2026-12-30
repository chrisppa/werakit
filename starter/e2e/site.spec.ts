import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const pages = ["/", "/about", "/contact", "/style-guide", "/no-such-page"];

async function expectAccessible(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(
    violations.map(({ id, nodes }) => [id, nodes.map((node) => node.html)]),
  ).toEqual([]);
}

for (const path of pages) {
  test(`${path} is accessible and fits narrow screens`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expectAccessible(page);

    await page.setViewportSize({ width: 320, height: 640 });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

test("the menu opens a page and marks it as current", async ({
  page,
  isMobile,
}) => {
  await page.goto("/");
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

test("the modal closes with Escape and gives focus back", async ({ page }) => {
  await page.goto("/style-guide");
  const opener = page.getByRole("button", { name: "Open modal" });
  await opener.click();
  await expect(page.getByRole("dialog")).toBeVisible();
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

test("the contact form explains a mistake", async ({ page }) => {
  await page.goto("/contact");
  await page.getByLabel("Name").fill("Ada");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByLabel("Email")).toBeFocused();
  await expect(page.getByLabel("Name")).toHaveValue("Ada");
  await expectAccessible(page);
});

test("pages are sent with security headers", async ({ request }) => {
  const headers = (await request.get("/")).headers();
  expect(headers["content-security-policy"]).toContain(
    "frame-ancestors 'none'",
  );
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["x-powered-by"]).toBeUndefined();
});
