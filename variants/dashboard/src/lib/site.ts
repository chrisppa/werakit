import type { Route } from "next";
import { env } from "@/lib/env";

type SitePage = { label: string; path: Route };

export const siteConfig = {
  name: "My Site",
  description: "One sentence about what people do here.",
  url: env.NEXT_PUBLIC_SITE_URL,
  locale: "en",
};

/** The pages in the sidebar. */
export const sitePages: SitePage[] = [
  { label: "Overview", path: "/" },
  { label: "Tasks", path: "/tasks" },
];
