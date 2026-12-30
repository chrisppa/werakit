# Backend: separate API

The API is its own project, such as Spring Boot or Quarkus. This site calls it from the server, so visitors never see its address.

- `API_URL` in `.env.local` is the API's address, without a trailing slash. It must also be set when building and running the live site.
- Services in `src/services` call it through `src/lib/api-client.ts`, which stops waiting after 10 seconds and checks every answer with Zod.
- When something goes wrong, the client throws an `ApiError` with the `status` and `body`.

## What this site calls now

- `GET /tasks?search=&page=1` returns `{ items, total, page, pageSize }`. Each item is `{ id, title, dueDate, done }`, with dates like `2027-02-01`.
- `POST /tasks` with `{ title, dueDate }` returns the new task.

Change the paths and shapes in the service to match your API. Pages don't need to change.

## Working without the API

```bash
node e2e/api.mts
```

This starts a small stand-in at http://localhost:8080. The browser tests use it too, so keep it in step with the real API.

## Before going live

- Add sign-in, and send the visitor's token with each call in `api-client.ts`.
- The API must check who is calling and every value it gets. This site's checks can be skipped by calling the API directly.
