import { connection } from "next/server";
import { Suspense } from "react";
import { TaskTable } from "@/app/(app)/tasks/task-table";
import { ButtonLink } from "@/components/ui/button";
import { LoadingRows } from "@/components/ui/loading-rows";
import { PageHeader } from "@/components/ui/page-header";
import { listTasks } from "@/services/tasks";

export default function OverviewPage() {
  return (
    <>
      <PageHeader title="Overview" />
      <section className="mt-8">
        <h2 className="text-headline">Due first</h2>
        <div className="mt-4">
          <Suspense fallback={<LoadingRows label="Loading tasks" />}>
            <DueFirst />
          </Suspense>
        </div>
        <ButtonLink href="/tasks" variant="secondary" className="mt-6">
          See all tasks
        </ButtonLink>
      </section>
    </>
  );
}

async function DueFirst() {
  await connection();
  const { items } = await listTasks();
  if (!items.length) return <p>There are no tasks yet.</p>;
  return <TaskTable label="Tasks due first" tasks={items.slice(0, 5)} />;
}
