import { afterEach, expect, test, vi } from "vitest";
import { sendContactMessage } from "@/services/contact";

const fetchMock = vi.spyOn(globalThis, "fetch");
afterEach(() => fetchMock.mockReset());

const message = { name: "Ada", email: "ada@example.com", message: "Hello" };

test("a message the API accepts counts as sent", async () => {
  fetchMock.mockResolvedValue(new Response(null, { status: 202 }));
  expect(await sendContactMessage(message)).toEqual({ sent: true });
});

test("a message the API refuses is never counted as sent", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  fetchMock.mockResolvedValue(new Response(null, { status: 500 }));
  expect(await sendContactMessage(message)).toEqual({
    sent: false,
    reason: "unavailable",
  });
});
