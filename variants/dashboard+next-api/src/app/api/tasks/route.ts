import type { NextRequest } from "next/server";
import { problem, readJson } from "@/lib/http";
import { createTask, listTasks, taskInput } from "@/services/tasks";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const page = Number(searchParams.get("page") ?? 1);
  if (!Number.isInteger(page) || page < 1) {
    return problem(400, "The page must be a whole number from 1");
  }
  return Response.json(
    await listTasks({ search: searchParams.get("search") ?? "", page }),
  );
}

export async function POST(request: Request) {
  const body = await readJson(request, taskInput);
  if ("response" in body) return body.response;
  return Response.json(await createTask(body.data), { status: 201 });
}
