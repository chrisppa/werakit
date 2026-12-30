import { afterEach, beforeEach, expect, test, vi } from "vitest";

beforeEach(() => vi.resetModules());
afterEach(() => vi.unstubAllEnvs());

test("a missing site address stops the site and points to the example file", async () => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", undefined);
  await expect(import("@/lib/env")).rejects.toThrow(/\.env\.example/);
});

test("the style guide is hidden unless it is switched on", async () => {
  vi.stubEnv("SHOW_STYLE_GUIDE", "");
  const { serverEnv } = await import("@/lib/env.server");
  expect(serverEnv.SHOW_STYLE_GUIDE).toBe(false);
});
