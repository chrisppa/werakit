import { ButtonLink } from "@/components/ui/button";
import { Container, Section } from "@/components/ui/section";
import { siteConfig } from "@/lib/site";

export default function HomePage() {
  return (
    <>
      <Section className="sm:py-28">
        <Container>
          <h1 className="max-w-3xl text-display">{siteConfig.name}</h1>
          <p className="mt-5 max-w-xl text-lead text-ink-muted">
            Say what you do and who it is for, in one or two plain sentences.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/contact">Contact us</ButtonLink>
            <ButtonLink href="/about" variant="secondary">
              About us
            </ButtonLink>
          </div>
        </Container>
      </Section>
      <Section tone="surface">
        <Container className="grid gap-x-12 gap-y-4 md:grid-cols-2">
          <h2 className="text-headline">What you offer</h2>
          <p className="max-w-prose">
            Describe the main thing people come here for. Replace this text and
            add sections as the site grows.
          </p>
        </Container>
      </Section>
    </>
  );
}
