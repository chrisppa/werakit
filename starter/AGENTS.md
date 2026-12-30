<!-- wera:shared:start -->
<!-- WeraKit updates this part. Put this project's own rules under "This project" below. -->

# Shared rules

## Before writing code

- **Next.js:** this version differs from what you may remember. Read the matching page in `node_modules/next/dist/docs/` first.
- **HTML, CSS and browser code:** search the `modern-web-guidance` skill in `.agents/skills/` first, and follow the guides that match.
- **Reuse before adding:** look in `components/ui`, `components/layout`, `hooks` and `lib`. Extend what is there instead of making a second version.
- **New library:** only when the platform and the installed libraries can't do it. Ask first.

## Where things go

- `src/app`: pages. Parts used by one page sit beside it.
- `src/components/ui`: shared parts with no business meaning (button, field, modal, toast).
- `src/components/layout`: header, footer and navigation.
- `src/services`: the only place that gets or sends data. Pages and components call a service, never `fetch` or a database.
- `src/app/api`: addresses that other programs call. Each one checks its input, then calls a service.
- `src/hooks`, `src/lib`, `src/types`: shared hooks, helpers and types.
- `tests`: unit tests. `e2e`: browser and accessibility tests.

## Code

- Components run on the server unless they need state, effects or browser events. Keep `"use client"` on the smallest part.
- Check everything a visitor sends on the server with Zod, even when the browser checked it too.
- Add new settings to `lib/env.ts` (public) or `lib/env.server.ts` (secret), and to `.env.example`. Never commit `.env.local`.
- Default to no comments. When the code can't show the reason, write one short line. Never describe what the code does.

## Design

- Use the names in `globals.css` (`bg-surface`, `text-ink-muted`, `text-headline`). No one-off colours or text sizes.
- No AI-looking design: no gradients, glows, glass effects, decorative dots or badges, coloured words in headings, small capitals above headings, or an icon on every card.
- Write plain, specific text. Never invent customers, numbers or quotes.
- Keep movement small and put it behind `motion-safe:`.
- Modals with a form stay open on an outside click, so nothing typed is lost.
- Check every new shared part on `/style-guide`, on a phone width and a wide screen.

## Supported browsers

Chrome and Edge 111, Safari 16.4, Firefox 128, and newer. Anything newer than these needs a fallback that still works.

## Skills

They are in `.agents/skills/`, linked for Claude Code in `.claude/skills/`.

- `modern-web-guidance`: search it before any HTML, CSS or browser code.
- `ship-pr`: branch, commit, push and open a pull request. Use it when asked to ship, or after a merge to tidy up.
- `review-mr`: review a branch before it is merged.
- `pr-description`: write only the title and description of a pull request.
- `plain-writing`: use it for page text, messages, docs and replies.

## Git

- Commit, push or open a pull request only when asked. Never merge one.
- One concern per pull request, into `develop`. `main` is the live site.
- One-line messages like `feat: add the booking form`, with no AI attribution.

## Before saying it is done

- Every change comes with tests: unit tests for logic, browser tests for what a visitor does.
- Run `npm run check`. It runs formatting, lint, types, unit, browser and accessibility tests.
- Say plainly what was not tested.

<!-- wera:shared:end -->

# This project

- **What it is:** describe the site and who uses it.
- **Welcome page:** `src/app/(welcome)` is only a greeting with its own look. Do not copy its style. Remove it as the README says when the real home page starts, then delete this line.
- **Brand:** colours in `src/app/globals.css`, fonts in `src/lib/fonts.ts`, name and pages in `src/lib/site.ts`.
