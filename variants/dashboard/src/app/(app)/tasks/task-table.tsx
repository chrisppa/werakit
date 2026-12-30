import { Table, type Column } from "@/components/ui/table";
import { formatDate } from "@/lib/format-date";
import type { Task } from "@/services/tasks";

const columns: [Column<Task>, ...Column<Task>[]] = [
  { header: "Task", cell: ({ title }) => title },
  { header: "Due", cell: ({ dueDate }) => formatDate(dueDate) },
  { header: "Status", cell: ({ done }) => (done ? "Done" : "To do") },
];

export function TaskTable({ label, tasks }: { label: string; tasks: Task[] }) {
  return <Table label={label} columns={columns} rows={tasks} />;
}
