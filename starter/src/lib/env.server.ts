import "server-only";
import { z } from "zod";

const parsed = z
  .object({ SHOW_STYLE_GUIDE: z.stringbool().default(false) })
  .safeParse({ SHOW_STYLE_GUIDE: process.env.SHOW_STYLE_GUIDE || undefined });

if (!parsed.success) {
  throw new Error(
    `Check .env.local against .env.example:\n${z.prettifyError(parsed.error)}`,
  );
}

/** Settings and secrets that must stay on the server. */
export const serverEnv = parsed.data;
