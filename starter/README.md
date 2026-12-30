# My Site

## Start

```bash
npm install
cp .env.example .env.local
npm run dev
```

Then open http://localhost:3000. The shared parts are at http://localhost:3000/style-guide.

## Make it yours

1. **Name, description, email and pages:** `src/lib/site.ts`
2. **Colours and text sizes:** `src/app/globals.css`
3. **Fonts:** `src/lib/fonts.ts`
4. **Icon:** `src/app/icon.svg`
5. **Contact form:** connect it in `src/services/contact.ts`. Until then it tells visitors that the message was not sent.
6. **Home page:** delete the `src/app/(welcome)` folder and `tests/go-live-warning.test.ts`, then rename `src/app/(site)/home.tsx` to `page.tsx`.
7. **This project's rules:** the "This project" part of `AGENTS.md`

## Commands

- `npm run dev`: work on the site
- `npm run check`: every check, including browser tests (needs Google Chrome)
- `npm run format`: tidy the formatting
- `npm run build` then `npm start`: run it as it will run live

## Going live

Set `NEXT_PUBLIC_SITE_URL` to the real address before building.
