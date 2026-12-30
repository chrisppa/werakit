import "server-only";
import type { z } from "zod";
import { serverEnv } from "@/lib/env.server";

const timeout = 10_000;

/** The API refused the request, failed, or could not be reached. `status` is 0 when there was no answer. */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    /** The body of the error, often in the RFC 9457 format. */
    readonly body?: unknown,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = "ApiError";
  }
}

async function request<T>(
  method: string,
  path: `/${string}`,
  schema: z.ZodType<T>,
  body?: unknown,
): Promise<T> {
  const call = `${method} ${path}`;
  let status: number;
  let text: string;

  try {
    const response = await fetch(`${serverEnv.API_URL}${path}`, {
      method,
      headers: {
        Accept: "application/json",
        ...(body !== undefined && { "Content-Type": "application/json" }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(timeout),
    });
    status = response.status;
    text = await response.text();
  } catch (cause) {
    throw new ApiError(`${call} got no answer`, 0, undefined, { cause });
  }

  const failed = status < 200 || status > 299;
  let data: unknown;
  try {
    data = text ? JSON.parse(text) : undefined;
  } catch (cause) {
    if (!failed) {
      throw new ApiError(`${call} did not return JSON`, status, text, {
        cause,
      });
    }
    data = text;
  }

  if (failed) throw new ApiError(`${call} returned ${status}`, status, data);

  const parsed = schema.safeParse(data);
  if (!parsed.success) {
    throw new ApiError(`${call} returned unexpected data`, status, data, {
      cause: parsed.error,
    });
  }
  return parsed.data;
}

/** Calls the separate API. Only services use this. */
export const api = {
  get: <T>(path: `/${string}`, schema: z.ZodType<T>) =>
    request("GET", path, schema),
  post: <T>(path: `/${string}`, body: unknown, schema: z.ZodType<T>) =>
    request("POST", path, schema, body),
  put: <T>(path: `/${string}`, body: unknown, schema: z.ZodType<T>) =>
    request("PUT", path, schema, body),
  delete: <T>(path: `/${string}`, schema: z.ZodType<T>) =>
    request("DELETE", path, schema),
};
