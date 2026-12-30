import { useEffect, type RefObject } from "react";

/** Moves focus to the first field with an error each time a form comes back with one. */
export function useFocusFirstError(
  form: RefObject<HTMLFormElement | null>,
  state: { status: string },
) {
  useEffect(() => {
    if (state.status !== "invalid") return;
    form.current?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
  }, [form, state]);
}
