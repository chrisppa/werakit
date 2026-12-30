"use client";

import { Toaster as SonnerToaster } from "sonner";

export { toast } from "sonner";

/** Toasts confirm small actions. Anything the visitor must read belongs on the page. */
export function Toaster() {
  return (
    <SonnerToaster
      position="bottom-right"
      closeButton
      duration={8000}
      toastOptions={{
        classNames: {
          toast:
            "rounded-panel! border-line! bg-canvas! font-body! text-body! text-ink! shadow-md!",
          description: "text-ink-muted!",
          success: "[&_[data-icon]]:text-success",
          error: "[&_[data-icon]]:text-danger",
        },
      }}
    />
  );
}
