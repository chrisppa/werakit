import type { ReactNode } from "react";
import { SiteFrame } from "@/components/layout/site-frame";
import { Container } from "@/components/ui/section";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <SiteFrame>
      <Container className="py-8 sm:py-10">{children}</Container>
    </SiteFrame>
  );
}
