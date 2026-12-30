import { expect, test } from "@playwright/test";

test("a task added through the API shows on the page", async ({
  page,
  request,
}, { project }) => {
  const health = await request.get("/api/health");
  expect(await health.json()).toEqual({ status: "ok" });

  const title = `Sent from ${project.name}`;
  const response = await request.post("/api/tasks", {
    data: { title, dueDate: "2027-03-02" },
  });
  expect(response.status()).toBe(201);

  await page.goto(`/tasks?search=${title}`);
  await expect(page.getByRole("rowheader", { name: title })).toBeVisible();
});
