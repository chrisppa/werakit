"use client";

import { X } from "lucide-react";
import {
  useEffect,
  useId,
  useRef,
  type PointerEvent,
  type ReactNode,
} from "react";

type ModalProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Leave off for modals with a form, so a stray click can't lose what was typed. */
  closeOnOutsideClick?: boolean;
  /** Buttons along the bottom, main action last. */
  footer?: ReactNode;
  /** Focus starts on the element marked `data-autofocus`: the first field, or the safe choice. */
  children: ReactNode;
};

function isOutside(event: PointerEvent<HTMLDialogElement>) {
  const box = event.currentTarget.getBoundingClientRect();
  return (
    event.clientX < box.left ||
    event.clientX > box.right ||
    event.clientY < box.top ||
    event.clientY > box.bottom
  );
}

export function Modal({
  open,
  onClose,
  title,
  closeOnOutsideClick = false,
  footer,
  children,
}: ModalProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const pressedOutside = useRef(false);
  const titleId = useId();

  useEffect(() => {
    if (!open) {
      dialog.current?.close();
      return;
    }
    dialog.current?.showModal();
    dialog.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
  }, [open]);

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onClose={onClose}
      onPointerDown={(event) => {
        pressedOutside.current = isOutside(event);
      }}
      onPointerUp={(event) => {
        // Both ends must be outside, so selecting text past the edge doesn't close it.
        if (closeOnOutsideClick && pressedOutside.current && isOutside(event)) {
          dialog.current?.close();
        }
      }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[min(32rem,calc(100vw-2rem))] overflow-y-auto rounded-panel border border-line bg-canvas text-ink"
    >
      <header className="flex items-start justify-between gap-4 px-6 pt-5">
        <h1 id={titleId} className="py-1.5 text-headline">
          {title}
        </h1>
        <button
          type="button"
          aria-label="Close"
          onClick={() => dialog.current?.close()}
          className="-mr-2.5 grid size-11 shrink-0 place-items-center rounded-control text-ink-muted hover:bg-surface hover:text-ink"
        >
          <X aria-hidden className="size-5" />
        </button>
      </header>
      <div className="px-6 pt-2 pb-6">{children}</div>
      {footer && (
        <footer className="flex flex-wrap justify-end gap-3 border-t border-line px-6 py-4">
          {footer}
        </footer>
      )}
    </dialog>
  );
}
