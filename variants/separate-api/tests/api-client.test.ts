import { afterEach, expect, test, vi } from "vitest";
import { z } from "zod";
import { api } from "@/lib/api-client";

const fetchMock = vi.spyOn(globalThis, "fetch");
afterEach(() => fetchMock.mockReset());

const thing = z.object({ id: z.string() });

test("it calls the API's address and returns checked data", async () => {
  fetchMock.mockResolvedValue(Response.json({ id: "1", extra: true }));

  expect(await api.post("/things", { name: "A" }, thing)).toEqual({ id: "1" });
  expect(fetchMock).toHaveBeenCalledWith(
    "https://api.example.com/things",
    expect.objectContaining({ method: "POST", body: '{"name":"A"}' }),
  );
});

test("an answer without a body is fine when none is expected", async () => {
  fetchMock.mockResolvedValue(new Response(null, { status: 204 }));
  expect(await api.delete("/things/1", z.undefined())).toBeUndefined();
});

test("a refusal keeps its status and details", async () => {
  fetchMock.mockResolvedValue(
    Response.json({ title: "Taken" }, { status: 409 }),
  );
  await expect(api.get("/things", thing)).rejects.toMatchObject({
    status: 409,
    body: { title: "Taken" },
  });
});

test("an HTML error page keeps its status", async () => {
  fetchMock.mockResolvedValue(new Response("<h1>Bad</h1>", { status: 502 }));
  await expect(api.get("/things", thing)).rejects.toMatchObject({
    status: 502,
  });
});

test("data in another shape is refused", async () => {
  fetchMock.mockResolvedValue(Response.json({ id: 1 }));
  await expect(api.get("/things", thing)).rejects.toThrow(/unexpected data/);
});

test("an API that is down is reported", async () => {
  fetchMock.mockRejectedValue(new TypeError("fetch failed"));
  await expect(api.get("/things", thing)).rejects.toMatchObject({ status: 0 });
});
