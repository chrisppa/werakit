import type { Metadata } from "next";
import { SiteFrame } from "@/components/layout/site-frame";
import { ButtonLink } from "@/components/ui/button";
import { Container, Section } from "@/components/ui/section";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <SiteFrame>
      <Section>
        <Container>
          <h1 className="text-title">Page not found</h1>
          <p className="mt-5 max-w-prose text-lead">
            The link may be old, or the address may have a typing mistake.
          </p>
          <ButtonLink href="/" className="mt-8">
            Go to the home page
          </ButtonLink>
        </Container>
      </Section>
    </SiteFrame>
  );
}
