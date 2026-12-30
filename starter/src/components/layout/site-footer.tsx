import Link from "next/link";
import { Container } from "@/components/ui/section";
import { siteConfig, sitePages } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-line">
      <Container className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 py-8 text-ink-muted">
        <p>© {siteConfig.name}</p>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-6">
            {sitePages.map(({ label, path }) => (
              <li key={path}>
                <Link
                  href={path}
                  className="inline-flex min-h-11 items-center hover:text-ink hover:underline"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </Container>
    </footer>
  );
}
