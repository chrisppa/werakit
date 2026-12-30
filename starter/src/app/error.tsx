"use client";

import { useEffect } from "react";
import { SiteFrame } from "@/components/layout/site-frame";
import { Button } from "@/components/ui/button";
import { Container, Section } from "@/components/ui/section";

export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <SiteFrame>
      <Section>
        <Container>
          <h1 className="text-title">This page didn&apos;t load</h1>
          <p className="mt-5 max-w-prose text-lead">
            Something went wrong on our side. Try again, or come back later.
          </p>
          <Button className="mt-8" onClick={() => retry()}>
            Try again
          </Button>
        </Container>
      </Section>
    </SiteFrame>
  );
}
