import "server-only";
import { z } from "zod";

export const contactMessage = z.object({
  name: z.string().trim().min(1, "Enter your name").max(100),
  email: z.email("Enter an email address, like name@example.com"),
  message: z.string().trim().min(1, "Enter your message").max(5000),
});

export type ContactMessage = z.infer<typeof contactMessage>;

type SendResult =
  { sent: true } | { sent: false; reason: "not-connected" | "unavailable" };

/** Delivers a message from the contact form. */
// TODO: send the message to the backend or an email service, then return { sent: true }.
export async function sendContactMessage(
  message: ContactMessage,
): Promise<SendResult> {
  void message;
  return { sent: false, reason: "not-connected" };
}
