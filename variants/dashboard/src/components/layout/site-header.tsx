import Link from "next/link";
import { MobileNav } from "@/components/layout/mobile-nav";
import { NavLinks } from "@/components/layout/nav-links";
import { siteConfig } from "@/lib/site";

/** A bar with a menu on phones, and a sidebar on wider screens. */
export function SiteHeader() {
  return (
    <header className="relative z-10 border-b border-line bg-surface md:sticky md:top-0 md:h-dvh md:w-60 md:shrink-0 md:overflow-y-auto md:border-r md:border-b-0">
      <div className="flex min-h-16 items-center justify-between gap-4 px-5">
        <Link
          href="/"
          className="inline-flex min-h-11 min-w-0 items-center text-lead font-semibold"
        >
          {siteConfig.name}
        </Link>
        <MobileNav />
      </div>
      <nav aria-label="Main" className="px-3 pb-5 max-md:hidden">
        <NavLinks className="flex flex-col gap-1" />
      </nav>
    </header>
  );
}
