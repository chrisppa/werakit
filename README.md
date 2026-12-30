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
