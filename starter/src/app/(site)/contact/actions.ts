"use server";

import { z } from "zod";
import {
  contactMessage,
  sendContactMessage,
  type ContactMessage,
} from "@/services/contact";
import type { FormState } from "@/types/form-state";

export type ContactFormState = FormState<keyof ContactMessage>;

const notSent = {
  "not-connected":
    "Your message was not sent, because this form isn't set up yet.",
  unavailable: "Your message was not sent. Try again in a few minutes.",
};

export async function submitContactForm(
  _previous: ContactFormState,
  form: FormData,
): Promise<ContactFormState> {
  const values = {
    name: String(form.get("name") ?? ""),
    email: String(form.get("email") ?? ""),
    message: String(form.get("message") ?? ""),
  };
  const parsed = contactMessage.safeParse(values);

  if (!parsed.success) {
    const { fieldErrors } = z.flattenError(parsed.error);
    return {
      status: "invalid",
      values,
      fieldErrors: {
        name: fieldErrors.name?.[0],
        email: fieldErrors.email?.[0],
        message: fieldErrors.message?.[0],
      },
    };
  }

  const result = await sendContactMessage(parsed.data);
  if (result.sent) return { status: "sent" };
  return {
    status: "failed",
    values,
    message: notSent[result.reason],
  };
}
