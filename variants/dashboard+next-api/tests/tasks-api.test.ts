import { NextRequest } from "next/server";
import { expect, test } from "vitest";
import { GET, POST } from "@/app/api/tasks/route";

const address = "https://example.com/api/tasks";

const post = (body: unknown) =>
  POST(
    new Request(address, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
  );

test("a new task is saved and can be found", async () => {
  const created = await post({ title: "From the API", dueDate: "2027-03-01" });
  expect(created.status).toBe(201);

  const found = await GET(new NextRequest(`${address}?search=from the api`));
  expect((await found.json()).items).toEqual([await created.json()]);
});

test("wrong requests are explained", async () => {
  expect((await post({ title: "" })).status).toBe(422);
  expect((await GET(new NextRequest(`${address}?page=x`))).status).toBe(400);
});
