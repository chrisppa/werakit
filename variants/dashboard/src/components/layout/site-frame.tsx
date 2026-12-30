import type { ReactNode } from "react";
import { SiteHeader } from "@/components/layout/site-header";

/** Sidebar and main content. Error pages use it too, as they sit outside the page layouts. */
export function SiteFrame({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col md:flex-row">
      <a
        href="#content"
        className="sr-only z-20 rounded-control bg-brand px-4 py-3 text-on-brand focus:not-sr-only focus:absolute focus:top-2 focus:left-2"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="content" tabIndex={-1} className="min-w-0 flex-1 outline-none">
        {children}
      </main>
    </div>
  );
}
