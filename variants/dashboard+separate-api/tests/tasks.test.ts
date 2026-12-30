import { afterEach, expect, test, vi } from "vitest";
import { createTask, listTasks, taskInput } from "@/services/tasks";

const fetchMock = vi.spyOn(globalThis, "fetch");
afterEach(() => fetchMock.mockReset());

test("the search and page are sent to the API", async () => {
  const answer = { items: [], total: 0, page: 2, pageSize: 10 };
  fetchMock.mockResolvedValue(Response.json(answer));

  expect(await listTasks({ search: "a&b", page: 2 })).toEqual(answer);
  expect(fetchMock.mock.calls[0]?.[0]).toBe(
    "https://api.example.com/tasks?search=a%26b&page=2",
  );
});

test("a new task is sent to the API", async () => {
  const input = { title: "Call back", dueDate: "2027-03-01" };
  const saved = { ...input, id: "1", done: false };
  fetchMock.mockResolvedValue(Response.json(saved, { status: 201 }));

  expect(await createTask(input)).toEqual(saved);
});

test("a date that doesn't exist is refused", () => {
  expect(
    taskInput.safeParse({ title: "A", dueDate: "2027-02-30" }).success,
  ).toBe(false);
});
