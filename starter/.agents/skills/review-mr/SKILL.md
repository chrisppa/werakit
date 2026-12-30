---
name: review-mr
description: Review a merge request by comparing two git branches. Use when asked to review an MR, a colleague's branch, or changes between branches.
disable-model-invocation: true
---

# Review MR

Review the merge request from source branch `$1` into target branch `$2`. If `$2` is not given, default the target to the repository's integration branch (e.g. `development`, `main`, or `master` — whichever the repo uses).

## Instructions

### Step 1: Get the changes without touching the working tree
- Run `git fetch` so remote branches are current.
- Do NOT check out the source branch — the working tree may hold in-progress work. Review from refs instead:
  - `git log --oneline <target>..origin/<source>` for the commit list
  - `git diff <target>...origin/<source>` (three-dot) for the effective MR diff
  - `git show origin/<source>:<path>` to read full files as they exist on the branch

### Step 2: Review the diff
- Code quality, logic, and adherence to the project's standards and conventions (match its naming, formatting, and file-placement patterns).
- Potential bugs, security issues, or performance problems.
- Duplication of already-existing reusable logic is not allowed. Before flagging, survey the repo's shared code locations (e.g. `utils/`, `hooks/`, `components/`, `lib/`, or their equivalents) and the feature's own folders to confirm what actually exists.
- Verify the changes align with the project's architecture — generic code in shared locations, feature-specific code in the feature's own folders.
- Check for proper testing coverage where the project has a test suite; where it has none, note that instead of inventing a requirement.

### Step 3: Report
- Do not make any changes to any branch or file.
- Avoid verbose commentary. Present only points of interest: functional changes, UI changes, and changes in logic.
- For each finding give the file, the line if useful, what the issue is, and the concrete suggestion — ordered by weight, blockers first.
- Note genuinely good adoptions/design briefly so feedback stays balanced.
- End with a recommendation: approve, request changes, or comment — with a one-line reason.
