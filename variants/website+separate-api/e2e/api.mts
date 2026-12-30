// A stand-in for the separate API, for the browser tests and for working without it.
import { createServer } from "node:http";

const port = Number(process.env.PORT ?? 8080);

createServer(async (request, response) => {
  if (request.method === "GET" && request.url === "/") {
    return void response.end("ok");
  }
  if (request.method !== "POST" || request.url !== "/contact-messages") {
    return void response.writeHead(404).end();
  }
  const chunks: Buffer[] = [];
  for await (const chunk of request) chunks.push(chunk as Buffer);
  const { message } = JSON.parse(Buffer.concat(chunks).toString()) as {
    message: string;
  };
  response.writeHead(message === "fail" ? 500 : 202).end();
}).listen(port, () => console.log(`Stand-in API at http://localhost:${port}`));
