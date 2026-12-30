/** What a form's server action returns to the form. */
export type FormState<Field extends string> = {
  status: "idle" | "invalid" | "failed" | "sent";
  message?: string;
  fieldErrors?: Partial<Record<Field, string>>;
  /** What the visitor typed, so an error never empties the form. */
  values?: Partial<Record<Field, string>>;
};
