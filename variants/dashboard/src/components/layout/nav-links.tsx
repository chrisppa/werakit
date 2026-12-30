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
                "flex min-h-11 items-center rounded-control border border-transparent px-3 hover:bg-canvas",
                current && "border-line bg-canvas font-semibold",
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
