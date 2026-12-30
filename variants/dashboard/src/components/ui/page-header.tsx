import type { ReactNode } from "react";

export function PageHeader({
  title,
  children,
}: {
  title: string;
  /** The page's main action. */
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <h1 className="text-title">{title}</h1>
      {children}
    </div>
  );
}
