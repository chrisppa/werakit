import { expect, test } from "@playwright/test";
import { expectAccessible, testPages } from "./checks";

testPages(["/", "/tasks", "/tasks?search=nothing-like-this"]);

test("the menu opens a page and marks it as current", async ({
  page,
  isMobile,
}) => {
  await page.goto("/");
  const menu = page.getByRole("button", { name: "Menu" });
  if (isMobile) await menu.click();

  const nav = page.getByRole("navigation", { name: "Main" });
  await nav.getByRole("link", { name: "Tasks" }).click();
  await expect(page).toHaveURL("/tasks");

  if (isMobile) {
    await expect(menu).toHaveAttribute("aria-expanded", "false");
    await menu.click();
    await expectAccessible(page);
  }
  await expect(nav.getByRole("link", { name: "Tasks" })).toHaveAttribute(
    "aria-current",
    "page",
  );
});

test("a task can be added and found", async ({ page }, { project }) => {
  const title = `Check the ${project.name} page`;
  await page.goto("/tasks");
  await page.getByRole("button", { name: "Add task" }).click();

  const modal = page.getByRole("dialog", { name: "Add a task" });
  await expect(modal.getByLabel("What needs doing")).toBeFocused();
  await modal.getByRole("button", { name: "Add task" }).click();
  await expect(modal.getByText("Enter what needs doing")).toBeVisible();
  await expectAccessible(page);

  await modal.getByLabel("What needs doing").fill(title);
  await modal.getByLabel("Due date").fill("2027-03-01");
  await modal.getByRole("button", { name: "Add task" }).click();
  await expect(modal).toBeHidden();
  await expect(page.getByText("Task added")).toBeVisible();

  await page.getByLabel("Search tasks").fill(title);
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page).toHaveURL(/search=Check/);
  await expect(page.getByRole("rowheader", { name: title })).toBeVisible();
  await expect(page.getByRole("rowheader")).toHaveCount(1);
});

test("the next page shows the rest of the tasks", async ({ page }) => {
  await page.goto("/tasks");
  await page.getByRole("link", { name: "Next", exact: true }).click();
  await expect(page).toHaveURL(/page=2/);
  await expect(page.getByText(/^Page 2 of/)).toBeVisible();
});
