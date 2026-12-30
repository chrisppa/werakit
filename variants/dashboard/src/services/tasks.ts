import "server-only";
import { z } from "zod";

export const taskInput = z.object({
  title: z.string().trim().min(1, "Enter what needs doing").max(200),
  dueDate: z.iso.date("Choose a date"),
});

export type TaskInput = z.infer<typeof taskInput>;
export type Task = TaskInput & { id: string; done: boolean };
export type TaskPage = {
  items: Task[];
  total: number;
  page: number;
  pageSize: number;
};

const pageSize = 10;

// TODO: replace this sample list with a database. It empties each time the server restarts.
const shared = globalThis as { sampleTasks?: Task[] };

function sampleTasks() {
  return (shared.sampleTasks ??= Array.from({ length: 12 }, (_, index) => ({
    id: `sample-${index + 1}`,
    title: `Sample task ${index + 1}`,
    dueDate: `2027-02-${String(index + 1).padStart(2, "0")}`,
    done: index % 4 === 3,
  })));
}

/** Tasks by due date, a page at a time. A page past the end gives the last one. */
export async function listTasks({
  search = "",
  page = 1,
}: { search?: string; page?: number } = {}): Promise<TaskPage> {
  const matches = sampleTasks()
    .filter(({ title }) => title.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const current = Math.min(
    page,
    Math.max(1, Math.ceil(matches.length / pageSize)),
  );

  return {
    items: matches.slice((current - 1) * pageSize, current * pageSize),
    total: matches.length,
    page: current,
    pageSize,
  };
}

export async function createTask(input: TaskInput): Promise<Task> {
  const task = { ...input, id: crypto.randomUUID(), done: false };
  sampleTasks().push(task);
  return task;
}
