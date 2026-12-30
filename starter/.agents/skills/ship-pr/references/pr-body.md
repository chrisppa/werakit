# PR body template

Keep it real and specific — a reviewer should understand the change without reading every line of the diff.

```markdown
## Summary
One or two sentences: what this PR does and why.

## What changed
- Bullet the concrete changes, grouped by file/area where helpful.
- Call out anything non-obvious (a workaround, a schema change, a new dependency).

## Test plan
- What you actually verified: typecheck + lint pass; the specific behaviour you exercised (route returned X, script produced Y, N/N requests succeeded).
- Note anything you could NOT verify and why (e.g. needs a real login / production env).

## Notes
- Follow-ups deliberately left out of this PR.
- Env vars or manual steps a deployer needs.
- If stacked: "Stacked on #NN — merge that first; this then retargets to develop."
```

## Guidance
- **Title**: imperative and specific, conventional-commit prefix if the repo uses them (`feat: add …`). Never "updates" or "misc".
- Match any repo template at `.github/PULL_REQUEST_TEMPLATE.md` if one exists — it wins over this default.
- Don't overclaim the test plan. If something is unverified, say so.
- Omit sections that genuinely don't apply rather than padding them.
