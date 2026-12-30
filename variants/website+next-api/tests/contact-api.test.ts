import { expect, test, vi } from "vitest";
import { POST } from "@/app/api/contact/route";
import { sendContactMessage } from "@/services/contact";

vi.mock("@/services/contact", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/services/contact")>()),
  sendContactMessage: vi.fn(),
}));

const send = vi.mocked(sendContactMessage);
const message = { name: "Ada", email: "ada@example.com", message: "Hello" };

const post = (body: unknown) =>
  POST(
    new Request("https://example.com/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
  );

test("a good message is accepted", async () => {
  send.mockResolvedValue({ sent: true });
  expect((await post(message)).status).toBe(202);
  expect(send).toHaveBeenCalledWith(message);
});

test("a message that wasn't sent is reported", async () => {
  send.mockResolvedValue({ sent: false, reason: "not-connected" });
  expect((await post(message)).status).toBe(503);
});

test("a wrong email never reaches the service", async () => {
  send.mockClear();
  expect((await post({ ...message, email: "ada@" })).status).toBe(422);
  expect(send).not.toHaveBeenCalled();
});
