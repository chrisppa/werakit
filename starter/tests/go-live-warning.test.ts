import { afterEach, expect, test, vi } from "vitest";
import { goLiveWarning } from "@/app/(welcome)/go-live-warning";

afterEach(() => vi.unstubAllEnvs());

test("a build for a real address warns about the welcome page", () => {
  vi.stubEnv("NODE_ENV", "production");
  expect(goLiveWarning("https://example.com")).toContain("example.com");
  expect(goLiveWarning("http://localhost:3000")).toBeUndefined();
});

test("nothing is said while developing", () => {
  vi.stubEnv("NODE_ENV", "development");
  expect(goLiveWarning("https://example.com")).toBeUndefined();
});
