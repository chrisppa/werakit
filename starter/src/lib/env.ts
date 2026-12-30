import { z } from "zod";

const parsed = z
  .object({ NEXT_PUBLIC_SITE_URL: z.url() })
  // Next.js only fills in public values that are read by their full name.
  .safeParse({ NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL });

if (!parsed.success) {
  throw new Error(
    `Check .env.local against .env.example:\n${z.prettifyError(parsed.error)}`,
  );
}

/** Settings that visitors' browsers can see. Secrets go in `env.server.ts`. */
export const env = parsed.data;
