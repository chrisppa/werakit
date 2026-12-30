"use client";

import { useActionState, useRef } from "react";
import {
  submitContactForm,
  type ContactFormState,
} from "@/app/(site)/contact/actions";
import { Button } from "@/components/ui/button";
import { TextAreaField, TextField } from "@/components/ui/field";
import { useFocusFirstError } from "@/hooks/use-focus-first-error";

const initialState: ContactFormState = { status: "idle" };

export function ContactForm() {
  const [state, submit, sending] = useActionState(
    submitContactForm,
    initialState,
  );
  const form = useRef<HTMLFormElement>(null);
  useFocusFirstError(form, state);

  return (
    <div className="mt-8 max-w-xl">
      <div role="status">
        {state.status === "sent" && (
          <p className="text-lead font-semibold text-success">
            Your message was sent. We will reply by email.
          </p>
        )}
        {state.status === "failed" && (
          <p className="mb-6 font-semibold text-danger">{state.message}</p>
        )}
      </div>
      {state.status !== "sent" && (
        <form
          ref={form}
          action={submit}
          // The server checks every field, so its messages replace the browser's.
          noValidate
          className="flex flex-col gap-6"
        >
          <TextField
            label="Name"
            name="name"
            autoComplete="name"
            required
            defaultValue={state.values?.name}
            error={state.fieldErrors?.name}
          />
          <TextField
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            required
            defaultValue={state.values?.email}
            error={state.fieldErrors?.email}
          />
          <TextAreaField
            label="Message"
            name="message"
            required
            defaultValue={state.values?.message}
            error={state.fieldErrors?.message}
          />
          <Button type="submit" disabled={sending} className="self-start">
            {sending ? "Sending…" : "Send message"}
          </Button>
        </form>
      )}
    </div>
  );
}
