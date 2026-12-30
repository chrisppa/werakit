import { expect, test } from "@playwright/test";

test("the API answers and explains a wrong request", async ({ request }) => {
  const health = await request.get("/api/health");
  expect(await health.json()).toEqual({ status: "ok" });

  const response = await request.post("/api/contact", { data: { name: "" } });
  expect(response.status()).toBe(422);
  expect((await response.json()).errors).toHaveProperty("email");
});
