import { expect, test } from "vitest";
import { createTask, listTasks, taskInput } from "@/services/tasks";

test("tasks come a page at a time, earliest first", async () => {
  const first = await listTasks();
  const last = await listTasks({ page: 99 });
  const dates = first.items.map(({ dueDate }) => dueDate);

  expect(first.items).toHaveLength(first.pageSize);
  expect(dates).toEqual(dates.toSorted());
  expect(last.page).toBe(2);
  expect(last.items.length).toBe(first.total - first.pageSize);
});

test("a new task can be found, whatever the letter case", async () => {
  await createTask({ title: "Order Paper", dueDate: "2027-03-01" });
  const { items } = await listTasks({ search: "order paper" });
  expect(items).toMatchObject([{ title: "Order Paper", done: false }]);
});

test("a date that doesn't exist is refused", () => {
  expect(
    taskInput.safeParse({ title: "A", dueDate: "2027-02-30" }).success,
  ).toBe(false);
});
