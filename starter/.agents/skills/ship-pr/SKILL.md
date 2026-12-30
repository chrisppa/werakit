---
name: ship-pr
description: Take finished work from local changes to an open pull request - branch, checks, focused commits, push and PR - and tidy up after it is merged. Use when the user asks to ship, commit and open a PR, open a release PR, or says a PR is merged.
---

# Ship a pull request

Turn the current work into a pull request that is easy to review. Never commit feature work directly to `develop` or `main`. Never merge: that is the user's decision.

If the user says a PR is merged, go to **After the merge**.

## Branches

- `develop` collects finished work. `main` is the live site.
- If the remote has no `develop`, create it from `main`, push it and tell the user. Do not change repository settings.
- Start each branch from `origin/develop` as `<type>/<slug>`, where the type is `feat`, `fix`, `docs` or `chore`. Open every feature PR into `develop`.
- If the project has no remote yet, stop and ask where it should live. Never create a public repository without being asked.

## Steps

1. **Look at the work.** Run `git status --short`, `git branch --show-current` and `git diff`. Group the changes by concern. Separate concerns become separate commits, or separate PRs.
2. **Branch.** Create the topic branch, or stay on a suitable one.
3. **Check.** Run `npm run check` and make it pass. Try the changed behaviour in the running site too.
4. **Reread the diff.** Cut comments that repeat the code. Make sure there are no secrets, `.env` files or unrelated files.
5. **Commit.** Stage named paths, one concern per commit. Write one-line messages like `feat: add the booking form`. Do not add AI attribution, or the names of sites used as design references.
6. **Push.** Run `git push -u origin <branch>`. Retry a few times if the network drops.
7. **Open the PR.** Run `gh pr create --base develop`, following `references/pr-body.md`. If the repository has `.github/PULL_REQUEST_TEMPLATE.md`, fill that in instead. State only checks you really ran.
8. **Report the link and stop.**

## PRs that depend on each other

Base the second PR on the first branch, keep it a draft, and say which one to merge first. After the first is merged, confirm the second shows `develop` as its base before the user merges it.

## Releases

Open a PR from `develop` into `main` only when asked. List every PR it carries, any setting or server step, and what to check on the live site. First confirm that each change is really in `develop`.

## After the merge

1. Switch to `develop`, pull, and confirm the change arrived. After a release, update `main` too.
2. Delete the branch locally and on the remote, then run `git remote prune origin`.
3. Report what is left.
