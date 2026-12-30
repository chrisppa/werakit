import "server-only";
import { z } from "zod";
import { api, ApiError } from "@/lib/api-client";

export const contactMessage = z.object({
  name: z.string().trim().min(1, "Enter your name").max(100),
  email: z.email("Enter an email address, like name@example.com"),
  message: z.string().trim().min(1, "Enter your message").max(5000),
});

export type ContactMessage = z.infer<typeof contactMessage>;

type SendResult =
  { sent: true } | { sent: false; reason: "not-connected" | "unavailable" };

/** Delivers a message from the contact form. */
export async function sendContactMessage(
  message: ContactMessage,
): Promise<SendResult> {
  try {
    await api.post("/contact-messages", message, z.unknown());
    return { sent: true };
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    console.error(error);
    return { sent: false, reason: "unavailable" };
  }
}
