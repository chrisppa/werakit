import type { Route } from "next";
import { ButtonLink } from "@/components/ui/button";

export function Pagination({
  page,
  pageSize,
  total,
  hrefFor,
}: {
  page: number;
  pageSize: number;
  total: number;
  hrefFor: (page: number) => Route;
}) {
  const pages = Math.ceil(total / pageSize);
  if (pages <= 1) return null;

  return (
    <nav
      aria-label="Pages"
      className="mt-6 flex flex-wrap items-center justify-between gap-4"
    >
      <p className="text-ink-muted">
        Page {page} of {pages}
      </p>
      <div className="flex gap-3">
        {page > 1 && (
          <ButtonLink href={hrefFor(page - 1)} variant="secondary">
            Previous
          </ButtonLink>
        )}
        {page < pages && (
          <ButtonLink href={hrefFor(page + 1)} variant="secondary">
            Next
          </ButtonLink>
        )}
      </div>
    </nav>
  );
}
