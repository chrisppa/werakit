import type { Metadata, Route } from "next";
import Form from "next/form";
import { Suspense } from "react";
import { AddTask } from "@/app/(app)/tasks/add-task";
import { TaskTable } from "@/app/(app)/tasks/task-table";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { LoadingRows } from "@/components/ui/loading-rows";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { listTasks } from "@/services/tasks";

export const metadata: Metadata = { title: "Tasks" };

type Search = PageProps<"/tasks">["searchParams"];

export default function TasksPage({ searchParams }: PageProps<"/tasks">) {
  return (
    <>
      <PageHeader title="Tasks">
        <AddTask />
      </PageHeader>
      <div className="mt-8">
        <Suspense fallback={<LoadingRows label="Loading tasks" rows={10} />}>
          <TaskResults searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  );
}

async function TaskResults({ searchParams }: { searchParams: Search }) {
  const { search, page } = await searchParams;
  const query = typeof search === "string" ? search.trim() : "";
  const tasks = await listTasks({
    search: query,
    page: Math.max(1, Math.trunc(Number(page)) || 1),
  });

  return (
    <>
      <search>
        <Form
          action="/tasks"
          key={query}
          className="flex max-w-xl flex-wrap items-end gap-3"
        >
          <div className="min-w-48 flex-1">
            <TextField
              label="Search tasks"
              name="search"
              type="search"
              defaultValue={query}
              showOptional={false}
            />
          </div>
          <Button type="submit" variant="secondary">
            Search
          </Button>
        </Form>
      </search>
      <div className="mt-6">
        {tasks.items.length ? (
          <TaskTable label="Tasks" tasks={tasks.items} />
        ) : (
          <p>
            {query
              ? `No tasks match “${query}”.`
              : "There are no tasks yet. Add the first one."}
          </p>
        )}
        <Pagination
          page={tasks.page}
          pageSize={tasks.pageSize}
          total={tasks.total}
          hrefFor={(target) =>
            `/tasks?${new URLSearchParams({
              ...(query && { search: query }),
              page: String(target),
            })}` as Route
          }
        />
      </div>
    </>
  );
}
