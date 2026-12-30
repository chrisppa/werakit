import type { Metadata } from "next";
import { ContactForm } from "@/app/(site)/contact/contact-form";
import { Container, Section } from "@/components/ui/section";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Send us a message.",
};

export default function ContactPage() {
  return (
    <Section>
      <Container>
        <h1 className="text-title">Contact us</h1>
        {siteConfig.email && (
          <p className="mt-5 text-lead">
            Email us at{" "}
            <a href={`mailto:${siteConfig.email}`} className="underline">
              {siteConfig.email}
            </a>
            , or send a message below.
          </p>
        )}
        <ContactForm />
      </Container>
    </Section>
  );
}
