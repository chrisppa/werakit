import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import { ContactForm } from "@/app/(site)/contact/contact-form";
import { sendContactMessage } from "@/services/contact";

vi.mock("@/services/contact", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/services/contact")>()),
  sendContactMessage: vi.fn(),
}));

const send = vi.mocked(sendContactMessage);

beforeEach(() => send.mockReset());

async function submitForm(email: string) {
  render(<ContactForm />);
  await userEvent.type(screen.getByLabelText("Name"), "Ada");
  await userEvent.type(screen.getByLabelText("Email"), email);
  await userEvent.type(screen.getByLabelText("Message"), "Hello");
  await userEvent.click(screen.getByRole("button", { name: "Send message" }));
}

test("a valid message is sent and confirmed", async () => {
  send.mockResolvedValue({ sent: true });
  await submitForm("ada@example.com");

  expect(await screen.findByText(/Your message was sent/)).toBeDefined();
  expect(send).toHaveBeenCalledWith({
    name: "Ada",
    email: "ada@example.com",
    message: "Hello",
  });
});

test("a mistake is explained, focused, and nothing typed is lost", async () => {
  await submitForm("ada@");

  expect(await screen.findByText(/Enter an email address/)).toBeDefined();
  expect(document.activeElement).toBe(screen.getByLabelText("Email"));
  expect(screen.getByLabelText<HTMLInputElement>("Name").value).toBe("Ada");
  expect(send).not.toHaveBeenCalled();
});

test("a message that wasn't sent is never shown as sent", async () => {
  send.mockResolvedValue({ sent: false, reason: "not-connected" });
  await submitForm("ada@example.com");

  expect(await screen.findByText(/was not sent/)).toBeDefined();
  expect(screen.getByLabelText<HTMLInputElement>("Message").value).toBe(
    "Hello",
  );
});
