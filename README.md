# WeraKit

One starter for every new website.

## Set up once per computer

```bash
npm install -g github:chrisppa/werakit
```

You need Node 24.15 or newer, Google Chrome for the browser tests, and access to this repo.

## Start a website

```bash
wera new my-site
```

It downloads the newest starter, names it, installs the libraries, saves the first commit and runs every check.

## What is here

- `starter/`: a real, working Next.js website. This is what every new project gets.
- `starter/AGENTS.md`: the rules. The part between the `wera:shared` markers is the same in every project.
- `cli/`: what `wera` does. It is downloaded fresh each time, so only `bin/wera.mjs` needs a new install when it changes.

## Change the starter

```bash
cd starter
npm install
cp .env.example .env.local
npm run dev
npm run check
```

Then run `npm test` in the main folder to test the `wera` command.

## Take part

Read [CONTRIBUTING.md](CONTRIBUTING.md) to suggest a change, and [SECURITY.md](SECURITY.md) to report a security problem. If WeraKit saves you time, you can [support it on Ko-fi](https://ko-fi.com/chrisppa).

## Licence

WeraKit is under the [MIT licence](LICENSE). Sites you make with it are yours: you can keep them private, sell them, and leave out our licence notice.

Two parts come from others and keep their own licences:

- the [Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance) skill, Apache 2.0, in `starter/.agents/licenses/modern-web-guidance.txt`
- the [Public Sans](https://github.com/uswds/public-sans) font, SIL Open Font License, in `starter/src/app/fonts/OFL.txt`
