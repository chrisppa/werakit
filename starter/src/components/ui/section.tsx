import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

/** Page width and side spacing. */
export function Container({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("mx-auto w-full max-w-6xl px-5 sm:px-8", className)}
      {...props}
    />
  );
}

export function Section({
  tone = "canvas",
  className,
  ...props
}: ComponentProps<"section"> & { tone?: "canvas" | "surface" }) {
  return (
    <section
      className={cn(
        "py-14 sm:py-20",
        tone === "surface" && "bg-surface",
        className,
      )}
      {...props}
    />
  );
}
