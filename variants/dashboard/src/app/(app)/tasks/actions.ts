"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { createTask, taskInput, type TaskInput } from "@/services/tasks";
import type { FormState } from "@/types/form-state";

export type TaskFormState = FormState<keyof TaskInput>;

export async function addTask(
  _previous: TaskFormState,
  form: FormData,
): Promise<TaskFormState> {
  const values = {
    title: String(form.get("title") ?? ""),
    dueDate: String(form.get("dueDate") ?? ""),
  };
  const parsed = taskInput.safeParse(values);

  if (!parsed.success) {
    const { fieldErrors } = z.flattenError(parsed.error);
    return {
      status: "invalid",
      values,
      fieldErrors: {
        title: fieldErrors.title?.[0],
        dueDate: fieldErrors.dueDate?.[0],
      },
    };
  }

  try {
    await createTask(parsed.data);
  } catch (error) {
    console.error(error);
    return {
      status: "failed",
      values,
      message: "The task was not added. Try again in a few minutes.",
    };
  }

  refresh();
  return { status: "sent" };
}
