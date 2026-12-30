# Contributing to WeraKit

Thank you for helping. By taking part, you agree to follow the [code of conduct](CODE_OF_CONDUCT.md).

## Ways to help

- **Report a bug or suggest an idea:** [open an issue](https://github.com/chrisppa/werakit/issues/new/choose). Search first, in case it is already there.
- **Report a security problem:** follow [SECURITY.md](SECURITY.md). Never use a public issue.
- **Fix something:** small fixes can go straight to a pull request. For anything bigger, open an issue first so we can agree on the approach.

WeraKit stays small on purpose. A part belongs in the starter only if most websites need it.

## Set up

You need Node 24.15 or newer and Google Chrome. Fork the repository, then:

```bash
git clone https://github.com/YOUR-NAME/werakit.git
cd werakit/starter
npm install
cp .env.example .env.local
npm run dev
```

- `starter/` is the website that every new project starts from.
- `variants/` holds the files that each type and backend adds on top.
- `cli/` and `bin/` are the `wera` command.

## Make a change

- Create a branch from `main`, and keep each pull request to one concern.
- Follow [`starter/AGENTS.md`](starter/AGENTS.md). Its rules are for people as well as AI tools.
- Add a test that fails without your change and passes with it.
- Ask before adding a library, and use versions released at least 7 days ago.
- Do not add a company's or client's branding, content or code.

## Check it

```bash
cd starter
npm run check
cd ..
npm test
```

To see what a new project looks like, run this from a folder outside the repository:

```bash
node path/to/werakit/bin/wera.mjs new test-site
```

## AI policy

You can use AI tools. You are responsible for everything you send.

- **Understand it.** Send only changes that you have read, tested and can explain.
- **Say so.** If AI wrote a meaningful part of the change, mention it in the pull request and say how you checked it.
- **Use your own words** in issues, descriptions and replies. Translation tools are fine.

We may close contributions that do not follow this.

## Pull requests

- Give the pull request a title that starts with a type: `feat:`, `fix:`, `docs:` or `chore:`. For example, `fix: keep the menu open while tabbing`.
- Fill in the template, including anything you did not test.
- Leave "Allow edits by maintainers" on, so small things can be fixed for you.

This is a small project looked after in spare time, so a reply can take a week or two.

## Licence

Your contribution is shared under the [MIT licence](LICENSE).
