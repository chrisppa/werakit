"use client";

import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";

type FieldProps = {
  label: string;
  hint?: string;
  error?: string;
  /** Turn off where "(optional)" makes no sense, such as a search box. */
  showOptional?: boolean;
};

type ControlProps = {
  id: string;
  "aria-invalid": true | undefined;
  "aria-describedby": string | undefined;
};

const controlClass =
  "w-full rounded-control border border-field-line bg-canvas px-3.5 py-2.5 text-[max(1rem,1em)] text-ink aria-invalid:border-danger";

function Field({
  label,
  hint,
  error,
  showOptional = true,
  required,
  children,
}: FieldProps & {
  required?: boolean;
  children: (control: ControlProps) => ReactNode;
}) {
  const id = useId();
  const hintId = hint && `${id}-hint`;
  const errorId = error && `${id}-error`;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="self-start font-semibold">
        {label}
        {!required && showOptional && (
          <span className="font-normal text-ink-muted"> (optional)</span>
        )}
      </label>
      {hint && (
        <p id={hintId} className="text-caption text-ink-muted">
          {hint}
        </p>
      )}
      {children({
        id,
        "aria-invalid": error ? true : undefined,
        "aria-describedby":
          [hintId, errorId].filter(Boolean).join(" ") || undefined,
      })}
      {error && (
        <p id={errorId} className="text-caption font-semibold text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

export function TextField({
  label,
  hint,
  error,
  showOptional,
  className,
  ...props
}: FieldProps & Omit<ComponentProps<"input">, "id">) {
  return (
    <Field
      label={label}
      hint={hint}
      error={error}
      showOptional={showOptional}
      required={props.required}
    >
      {(control) => (
        <input
          {...props}
          {...control}
          className={cn(controlClass, "min-h-12", className)}
        />
      )}
    </Field>
  );
}

export function TextAreaField({
  label,
  hint,
  error,
  showOptional,
  className,
  ...props
}: FieldProps & Omit<ComponentProps<"textarea">, "id">) {
  return (
    <Field
      label={label}
      hint={hint}
      error={error}
      showOptional={showOptional}
      required={props.required}
    >
      {(control) => (
        <textarea
          rows={5}
          {...props}
          {...control}
          className={cn(controlClass, className)}
        />
      )}
    </Field>
  );
}

export function SelectField({
  label,
  hint,
  error,
  showOptional,
  className,
  ...props
}: FieldProps & Omit<ComponentProps<"select">, "id">) {
  return (
    <Field
      label={label}
      hint={hint}
      error={error}
      showOptional={showOptional}
      required={props.required}
    >
      {(control) => (
        <select
          {...props}
          {...control}
          className={cn(controlClass, "min-h-12", className)}
        />
      )}
    </Field>
  );
}
