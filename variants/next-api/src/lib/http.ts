import "server-only";
import { z } from "zod";

const maxBodyLength = 100_000;

/** An error in the standard JSON format (RFC 9457). */
export function problem(
  status: number,
  title: string,
  details: Record<string, unknown> = {},
) {
  return Response.json(
    { title, status, ...details },
    { status, headers: { "Content-Type": "application/problem+json" } },
  );
}

/** Reads and checks a JSON body. Returns the data, or the error response to send back. */
export async function readJson<T>(
  request: Request,
  schema: z.ZodType<T>,
): Promise<{ data: T } | { response: Response }> {
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") {
    return { response: problem(403, "Requests from other sites are refused") };
  }
  if (
    request.headers.get("content-type")?.split(";")[0]?.trim() !==
    "application/json"
  ) {
    return { response: problem(415, "Send JSON") };
  }

  const declaredLength = Number(request.headers.get("content-length"));
  const text = declaredLength > maxBodyLength ? null : await request.text();
  if (text === null || text.length > maxBodyLength) {
    return { response: problem(413, "The request is too large") };
  }

  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return { response: problem(400, "The JSON has a mistake in it") };
  }

  const parsed = schema.safeParse(json);
  if (parsed.success) return { data: parsed.data };
  return {
    response: problem(422, "Some fields need correcting", {
      errors: z.flattenError(parsed.error).fieldErrors,
    }),
  };
}
