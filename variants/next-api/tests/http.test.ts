import { expect, test } from "vitest";
import { z } from "zod";
import { readJson } from "@/lib/http";

const schema = z.object({ name: z.string().min(1, "Enter a name") });

async function send(body: string, headers: Record<string, string> = {}) {
  const result = await readJson(
    new Request("https://example.com/api/things", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...headers },
      body,
    }),
    schema,
  );
  return "data" in result
    ? result.data
    : { status: result.response.status, ...(await result.response.json()) };
}

test("good JSON comes back checked", async () => {
  expect(await send('{"name":"Ada","extra":1}')).toEqual({ name: "Ada" });
});

test("wrong fields are named", async () => {
  expect(await send('{"name":""}')).toMatchObject({
    status: 422,
    errors: { name: ["Enter a name"] },
  });
});

test.each([
  ["broken JSON", "{", {}, 400],
  ["another site", "{}", { "Sec-Fetch-Site": "cross-site" }, 403],
  ["a form instead of JSON", "a=1", { "Content-Type": "text/plain" }, 415],
  ["a huge body", `"${"a".repeat(100_001)}"`, {}, 413],
])("%s is refused", async (_name, body, headers, status) => {
  expect(await send(body, headers)).toMatchObject({ status });
});
