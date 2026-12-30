import { problem, readJson } from "@/lib/http";
import { contactMessage, sendContactMessage } from "@/services/contact";

export async function POST(request: Request) {
  const body = await readJson(request, contactMessage);
  if ("response" in body) return body.response;

  const result = await sendContactMessage(body.data);
  return result.sent
    ? new Response(null, { status: 202 })
    : problem(503, "The message was not sent");
}
