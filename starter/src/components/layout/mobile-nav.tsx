"use client";

import { Menu, X } from "lucide-react";
import { useRef, useState, type KeyboardEvent } from "react";
import { NavLinks } from "@/components/layout/nav-links";

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const Icon = open ? X : Menu;

  function closeOnEscape(event: KeyboardEvent) {
    if (event.key !== "Escape" || !open) return;
    setOpen(false);
    button.current?.focus();
  }

  return (
    <nav aria-label="Main" className="md:hidden" onKeyDown={closeOnEscape}>
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen(!open)}
        className="-mr-3 inline-flex min-h-11 items-center gap-2 rounded-control px-3 font-semibold"
      >
        <Icon aria-hidden className="size-5" />
        Menu
      </button>
      <div
        id="mobile-menu"
        hidden={!open}
        className="absolute inset-x-0 top-full max-h-[calc(100dvh-5rem)] overflow-y-auto border-b border-line bg-canvas px-5 py-4 sm:px-8"
      >
        <NavLinks
          className="flex flex-col gap-1"
          onNavigate={() => setOpen(false)}
        />
      </div>
    </nav>
  );
}
