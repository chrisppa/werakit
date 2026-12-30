"use client";

import { useActionState, useRef, useState } from "react";
import { addTask, type TaskFormState } from "@/app/(app)/tasks/actions";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import { toast } from "@/components/ui/toast";
import { useFocusFirstError } from "@/hooks/use-focus-first-error";

export function AddTask() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>Add task</Button>
      <Modal open={open} onClose={close} title="Add a task">
        {open && <AddTaskForm onClose={close} />}
      </Modal>
    </>
  );
}

function AddTaskForm({ onClose }: { onClose: () => void }) {
  const [state, submit, adding] = useActionState(
    async (previous: TaskFormState, form: FormData) => {
      const next = await addTask(previous, form);
      if (next.status === "sent") {
        onClose();
        toast.success("Task added");
      }
      return next;
    },
    { status: "idle" },
  );
  const form = useRef<HTMLFormElement>(null);
  useFocusFirstError(form, state);

  return (
    <form
      ref={form}
      action={submit}
      // The server checks every field, so its messages replace the browser's.
      noValidate
      className="pt-2"
    >
      <div role="status">
        {state.status === "failed" && (
          <p className="mb-6 font-semibold text-danger">{state.message}</p>
        )}
      </div>
      <div className="flex flex-col gap-6">
        <TextField
          label="What needs doing"
          name="title"
          required
          data-autofocus
          defaultValue={state.values?.title}
          error={state.fieldErrors?.title}
        />
        <TextField
          label="Due date"
          name="dueDate"
          type="date"
          required
          defaultValue={state.values?.dueDate}
          error={state.fieldErrors?.dueDate}
        />
        <div className="flex flex-wrap justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={adding}>
            {adding ? "Adding…" : "Add task"}
          </Button>
        </div>
      </div>
    </form>
  );
}
