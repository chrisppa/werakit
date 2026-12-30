---
name: pr-description
description: Generates a pull request title and description from the current branch's commits and diff, following PR best practices (summary, type of change, changes made, how to test, risks, checklist). Use when the user asks to write, draft, or improve a PR/MR description, or after pushing a feature branch that needs a pull request.
---

# PR Description Generator

## Instructions

### Step 1: Gather context from git
Determine the base branch (ask the user only if ambiguous — default to `develop` if it exists, else `main`/`master`):

```bash
git branch --show-current
git log --oneline <base>..HEAD
git diff <base>...HEAD --stat
```

Read the full diff only for files where the stat summary isn't enough to describe the change accurately. If the branch has no commits ahead of base, stop and tell the user.

Also check for a repo template at `.github/PULL_REQUEST_TEMPLATE.md` or `.gitlab/merge_request_templates/` — if one exists, follow it instead of the default template below.

### Step 2: Write the title
- Imperative, concise, specific: "Add JWT authentication to login endpoint" — never "updates" or "fix stuff".
- Prefix with the conventional-commit type if the repo's history uses them (e.g. `feat:`, `fix:`, `docs:`).

### Step 3: Write the description
Use the template in `references/template.md`. Rules:

- **Summary**: 2–4 sentences — what changed and *why* (the problem it solves). Link the issue/ticket if the user mentions one or the branch name contains an ID.
- **Type of change**: check only the boxes that apply; delete rows that don't.
- **Changes made**: bullet the key modifications grouped by area — not a file-by-file diff dump. Derive from the commits; each commit group usually maps to one bullet.
- **How to test**: concrete numbered steps a reviewer can actually run (commands, URLs, credentials placeholders). Include what "working" looks like.
- **Risks / breaking changes**: migrations, env vars added, config changes, anything that breaks existing setups. Write "None" only if genuinely true.
- Omit any section with nothing meaningful to say rather than padding it.
- Never include secrets, real credentials, or internal URLs from the diff — use placeholders.

### Step 4: Deliver
Output the title and description in a fenced markdown block ready to paste. If the branch is pushed and `gh` is available, offer to create the PR directly:

```bash
gh pr create --base <base> --title "<title>" --body "<description>"
```

Only run `gh pr create` if the user confirms.
