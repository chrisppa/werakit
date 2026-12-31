<h1><img src="https://raw.githubusercontent.com/chrisppa/werakit/main/brand/logo.svg" alt="WeraKit" width="560"></h1>

**A Next.js starter with the boring parts already done.**

![Next.js](https://img.shields.io/badge/Next.js-2f2723?logo=nextdotjs&logoColor=white) ![React](https://img.shields.io/badge/React-2f2723?logo=react&logoColor=white) ![TypeScript](https://img.shields.io/badge/TypeScript-2f2723?logo=typescript&logoColor=white) ![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-2f2723?logo=tailwindcss&logoColor=white) ![Vitest](https://img.shields.io/badge/Vitest-2f2723?logo=vitest&logoColor=white) ![Playwright](https://img.shields.io/badge/Playwright-2f2723)

One command gives you a website or a dashboard with forms, modals, security headers, tests and accessibility checks in place. Bring your own backend, or use Next.js.

[![Support WeraKit on Ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/chrisppa)

## Set up once per computer

```bash
npm install -g werakit
```

You need Node 24.15 or newer, Git, and Google Chrome for the browser tests. To try it without installing, run `npx werakit new my-site`.

## Start a website

```bash
wera new my-site
```

It downloads the newest starter and asks:

1. **Type:** a _website_ with public pages, or a _dashboard_ with a sidebar, tables and forms.
2. **Backend:** _none yet_, a _Next.js API_ inside the project, or a _separate API_ such as Spring Boot or Quarkus.
3. **Open source:** whether to add an MIT licence and contributor guides. Say no for a client's site.

Then it installs the libraries, saves the first commit and runs every check. To skip the questions, use the options in `wera --help`.

## What is here

- `starter/`: a real, working Next.js website. Every new project starts from it.
- `variants/`: the files each type and backend adds on top. `cli/variants.mjs` lists the smaller changes.
- `starter/AGENTS.md`: the rules. The part between the `wera:shared` markers is the same in every project.
- `brand/`: the WeraKit logo and icon.
- `scripts/weekly.mjs`: the weekly update.
- `cli/`: what `wera` does. It is downloaded fresh each time, so only `bin/wera.mjs` needs a new install when it changes.

## Change the starter

```bash
cd starter
npm install
cp .env.example .env.local
npm run dev
npm run check
```

Then run `npm test` in the main folder to test the `wera` command. After changing `variants/`, create a project of that kind with `wera new`, because the files only work together with the starter. GitHub checks all six combinations on every pull request.

## Update a project

Inside any Next.js project that uses npm and Git, including one that did not start from WeraKit:

```bash
wera update
```

It updates the libraries, the skills and the shared rules in `AGENTS.md`, then runs the project's checks. A library that breaks something stays on its old version. The result is on a new branch for you to try, and pages and components are never changed. Add `--pr` to open a pull request too, or `--dry-run` to only list what is new.

A project without tests is only checked for building, types and lint, so look through its pages before merging.

## Update WeraKit every week

```bash
npm run weekly
```

Run it in the main folder. It takes about 5 minutes, or 15 when something breaks, and works in a temporary copy, so your own files are not touched.

1. It finds newer libraries and updates the `modern-web-guidance` skill. A library release has to be 7 days old first, in case a bad one is withdrawn.
2. It creates all six kinds of project and runs every check on each.
3. It opens one pull request. A library that breaks something stays on its old version and is named there. Big jumps, such as 4 to 5, are only listed, because they need a person to decide.

`npm run weekly -- --dry-run` only lists what is new. `--no-pr` leaves the result on a branch on your computer.

## Take part

Read [CONTRIBUTING.md](CONTRIBUTING.md) to suggest a change, and [SECURITY.md](SECURITY.md) to report a security problem.

## Licence

WeraKit is under the [MIT licence](LICENSE). Sites you make with it are yours: you can keep them private, sell them, and leave out our licence notice.

Three parts come from others and keep their own licences:

- the [Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance) skill, Apache 2.0, in `starter/.agents/licenses/modern-web-guidance.txt`
- the [Chelsea Market](https://fonts.google.com/specimen/Chelsea+Market) font, SIL Open Font License, in `starter/src/app/(welcome)/OFL.txt`
- the [Public Sans](https://github.com/uswds/public-sans) font, SIL Open Font License, in `starter/src/app/fonts/OFL.txt`
