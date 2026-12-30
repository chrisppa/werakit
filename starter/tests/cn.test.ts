import { expect, test } from "vitest";
import { cn } from "@/lib/cn";

test("the later of two conflicting classes wins", () => {
  expect(cn("px-4", "px-6")).toBe("px-6");
});

test("a text size and a text colour are both kept", () => {
  expect(cn("text-lead", "text-ink")).toBe("text-lead text-ink");
});
