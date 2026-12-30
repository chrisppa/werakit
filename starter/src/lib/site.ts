import type { Route } from "next";
import { env } from "@/lib/env";

type SitePage = { label: string; path: Route };

export const siteConfig = {
  name: "My Site",
  description: "One or two sentences about the site, shown in search results.",
  url: env.NEXT_PUBLIC_SITE_URL,
  locale: "en",
  /** Shown on the contact page once it is filled in. */
  email: null as string | null,
};

/** The pages in the header, footer and sitemap. */
export const sitePages: SitePage[] = [
  { label: "Home", path: "/" },
  { label: "About", path: "/about" },
  { label: "Contact", path: "/contact" },
];
