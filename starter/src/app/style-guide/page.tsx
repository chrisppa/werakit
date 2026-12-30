import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StyleGuideDemos } from "@/app/style-guide/demos";
import { SiteFrame } from "@/components/layout/site-frame";
import { Container } from "@/components/ui/section";
import { serverEnv } from "@/lib/env.server";

export const metadata: Metadata = {
  title: "Style guide",
  robots: { index: false },
};

const colours = [
  ["canvas", "bg-canvas"],
  ["surface", "bg-surface"],
  ["ink", "bg-ink"],
  ["ink-muted", "bg-ink-muted"],
  ["line", "bg-line"],
  ["field-line", "bg-field-line"],
  ["brand", "bg-brand"],
  ["brand-strong", "bg-brand-strong"],
  ["danger", "bg-danger"],
  ["success", "bg-success"],
] as const;

const textSizes = [
  ["display", "text-display"],
  ["title", "text-title"],
  ["headline", "text-headline"],
  ["lead", "text-lead"],
  ["body", "text-body"],
  ["caption", "text-caption"],
] as const;

export default function StyleGuidePage() {
  if (process.env.NODE_ENV === "production" && !serverEnv.SHOW_STYLE_GUIDE) {
    notFound();
  }

  return (
    <SiteFrame>
      <Container className="flex flex-col gap-14 py-14">
        <div>
          <h1 className="text-title">Style guide</h1>
          <p className="mt-3 max-w-prose text-ink-muted">
            Every shared colour, text size and part, to check a new brand at a
            glance.
          </p>
        </div>
        <section>
          <h2 className="text-headline">Colours</h2>
          <ul className="mt-5 grid grid-cols-2 gap-5 sm:grid-cols-5">
            {colours.map(([name, className]) => (
              <li key={name}>
                <div
                  className={`h-16 rounded-control border border-line ${className}`}
                />
                <span className="text-caption">{name}</span>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="text-headline">Text sizes</h2>
          <ul className="mt-5 flex flex-col gap-3">
            {textSizes.map(([name, className]) => (
              <li key={name} className={className}>
                {name}
              </li>
            ))}
          </ul>
        </section>
        <StyleGuideDemos />
      </Container>
    </SiteFrame>
  );
}
