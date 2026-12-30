// A stand-in for the separate API, for the browser tests and for working without it.
import { createServer } from "node:http";

const port = Number(process.env.PORT ?? 8080);
const pageSize = 10;

const tasks = Array.from({ length: 12 }, (_, index) => ({
  id: `sample-${index + 1}`,
  title: `Sample task ${index + 1}`,
  dueDate: `2027-02-${String(index + 1).padStart(2, "0")}`,
  done: index % 4 === 3,
}));

createServer(async (request, response) => {
  const url = new URL(request.url ?? "/", "http://localhost");
  const send = (status: number, body: unknown) =>
    void response
      .writeHead(status, { "Content-Type": "application/json" })
      .end(JSON.stringify(body));

  if (request.method === "GET" && url.pathname === "/") return send(200, "ok");
  if (url.pathname !== "/tasks") return send(404, { title: "Not found" });

  if (request.method === "POST") {
    const chunks: Buffer[] = [];
    for await (const chunk of request) chunks.push(chunk as Buffer);
    const input = JSON.parse(Buffer.concat(chunks).toString()) as {
      title: string;
      dueDate: string;
    };
    const task = { ...input, id: crypto.randomUUID(), done: false };
    tasks.push(task);
    return send(201, task);
  }

  const search = (url.searchParams.get("search") ?? "").toLowerCase();
  if (search === "fail") return send(500, { title: "Something broke" });

  const matches = tasks
    .filter(({ title }) => title.toLowerCase().includes(search))
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const page = Number(url.searchParams.get("page") ?? 1);
  send(200, {
    items: matches.slice((page - 1) * pageSize, page * pageSize),
    total: matches.length,
    page,
    pageSize,
  });
}).listen(port, () => console.log(`Stand-in API at http://localhost:${port}`));
