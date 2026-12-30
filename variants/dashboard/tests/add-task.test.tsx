import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import { AddTask } from "@/app/(app)/tasks/add-task";
import { toast } from "@/components/ui/toast";
import { createTask } from "@/services/tasks";

vi.mock("next/cache", () => ({ refresh: vi.fn() }));
vi.mock("@/services/tasks", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/services/tasks")>()),
  createTask: vi.fn(),
}));

const create = vi.mocked(createTask);
const success = vi.spyOn(toast, "success");

beforeEach(() => {
  create.mockReset();
  success.mockClear();
});

async function fillIn(title: string, dueDate: string) {
  render(<AddTask />);
  await userEvent.click(screen.getByRole("button", { name: "Add task" }));
  const dialog = screen.getByRole("dialog");
  const titleField = screen.getByLabelText("What needs doing");
  expect(document.activeElement).toBe(titleField);
  if (title) await userEvent.type(titleField, title);
  await userEvent.type(screen.getByLabelText("Due date"), dueDate);
  await userEvent.click(
    dialog.querySelector<HTMLElement>("button[type='submit']")!,
  );
}

test("a task is saved, confirmed and the modal closes", async () => {
  create.mockResolvedValue({
    id: "1",
    title: "Call back",
    dueDate: "2027-03-01",
    done: false,
  });
  await fillIn("Call back", "2027-03-01");

  await vi.waitFor(() => expect(success).toHaveBeenCalledWith("Task added"));
  expect(create).toHaveBeenCalledWith({
    title: "Call back",
    dueDate: "2027-03-01",
  });
  expect(screen.queryByRole("dialog")).toBeNull();
});

test("a missing title is explained and the date is kept", async () => {
  await fillIn("", "2027-03-01");

  expect(await screen.findByText("Enter what needs doing")).toBeDefined();
  expect(screen.getByLabelText<HTMLInputElement>("Due date").value).toBe(
    "2027-03-01",
  );
  expect(create).not.toHaveBeenCalled();
});

test("a failed save keeps the modal open and says so", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  create.mockRejectedValue(new Error("down"));
  await fillIn("Call back", "2027-03-01");

  expect(await screen.findByText(/was not added/)).toBeDefined();
  expect(success).not.toHaveBeenCalled();
});
