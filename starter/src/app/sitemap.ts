import type { MetadataRoute } from "next";
import { siteConfig, sitePages } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return sitePages.map(({ path }) => ({
    url: new URL(path, siteConfig.url).href,
  }));
}
