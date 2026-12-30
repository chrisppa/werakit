import Link from "next/link";
import { MobileNav } from "@/components/layout/mobile-nav";
import { NavLinks } from "@/components/layout/nav-links";
import { Container } from "@/components/ui/section";
import { siteConfig } from "@/lib/site";

export function SiteHeader() {
  return (
    <header className="relative z-10 border-b border-line bg-canvas">
      <Container className="flex min-h-16 flex-wrap items-center justify-between gap-x-8">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center text-lead font-semibold"
        >
          {siteConfig.name}
        </Link>
        <nav aria-label="Main" className="max-md:hidden">
          <NavLinks className="flex flex-wrap gap-x-7" />
        </nav>
        <MobileNav />
      </Container>
    </header>
  );
}
