# Backend: Next.js API

The website and its API run together, in this project.

- **Services** in `src/services` do the work: business rules and the database. Pages and forms call them directly.
- **Route handlers** in `src/app/api` give other programs, such as a mobile app, an address to call. Each one checks its input with `readJson`, then calls the same service.
- **Errors** use the standard JSON format from RFC 9457, through `problem` in `src/lib/http.ts`.

## Add an address

1. Add the function and its Zod schema to a service.
2. Add `src/app/api/<name>/route.ts`. Check the input, call the service, return `Response.json`.
3. Add tests for a good request and a refused one.

## Before going live

- **Anyone can call these addresses.** Add sign-in, and check who is calling in every route handler and server action.
- Limit how often one visitor can call an address that saves or sends something.
- Connect a real database or email service. The TODO comments in `src/services` show where.
- Point your uptime check at `/api/health`.
