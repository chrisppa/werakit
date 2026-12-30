import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { TextField } from "@/components/ui/field";

test("the hint and the error are read out with the field", () => {
  render(
    <TextField label="Phone" name="phone" required hint="Hint" error="Error" />,
  );
  const input = screen.getByRole("textbox", { name: "Phone" });
  const described = input
    .getAttribute("aria-describedby")!
    .split(" ")
    .map((id) => document.getElementById(id)?.textContent);

  expect(described).toEqual(["Hint", "Error"]);
  expect(input.getAttribute("aria-invalid")).toBe("true");
});

test("fields that aren't required say so", () => {
  render(<TextField label="Phone" name="phone" />);
  expect(screen.getByLabelText("Phone (optional)")).toBeDefined();
});
