"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { sitePages } from "@/lib/site";

export function NavLinks({
  className,
  onNavigate,
}: {
  className?: string;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  return (
    <ul className={className}>
      {sitePages.map(({ label, path }) => {
        const current =
          path === "/"
            ? pathname === "/"
            : `${pathname}/`.startsWith(`${path}/`);
        return (
          <li key={path}>
            <Link
              href={path}
              aria-current={current ? "page" : undefined}
              onClick={onNavigate}
              className={cn(
                "inline-flex min-h-11 items-center border-b-2 border-transparent hover:border-field-line",
                current && "border-brand font-semibold hover:border-brand",
              )}
            >
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
