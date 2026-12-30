import type { Metadata } from "next";
import { Container, Section } from "@/components/ui/section";

export const metadata: Metadata = {
  title: "About",
  description: "Who we are and what we do.",
};

export default function AboutPage() {
  return (
    <Section>
      <Container>
        <h1 className="text-title">About us</h1>
        <p className="mt-5 max-w-prose text-lead">
          Tell people who you are, where you are and why you started.
        </p>
      </Container>
    </Section>
  );
}
