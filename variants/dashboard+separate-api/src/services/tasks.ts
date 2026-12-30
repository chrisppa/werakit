import "server-only";
import { z } from "zod";
import { api } from "@/lib/api-client";

export const taskInput = z.object({
  title: z.string().trim().min(1, "Enter what needs doing").max(200),
  dueDate: z.iso.date("Choose a date"),
});

const task = z.object({
  id: z.string(),
  title: z.string(),
  dueDate: z.iso.date(),
  done: z.boolean(),
});

const taskPage = z.object({
  items: z.array(task),
  total: z.number(),
  page: z.number(),
  pageSize: z.number(),
});

export type TaskInput = z.infer<typeof taskInput>;
export type Task = z.infer<typeof task>;
export type TaskPage = z.infer<typeof taskPage>;

/** Tasks by due date, a page at a time. */
export async function listTasks({
  search = "",
  page = 1,
}: { search?: string; page?: number } = {}): Promise<TaskPage> {
  const query = new URLSearchParams({ search, page: String(page) });
  return api.get(`/tasks?${query}`, taskPage);
}

export async function createTask(input: TaskInput): Promise<Task> {
  return api.post("/tasks", input, task);
}
