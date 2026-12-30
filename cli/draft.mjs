import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { must, mustOnline, run, stopAll } from "./run.mjs";

export const today = new Date();
export const isoDay = today.toISOString().slice(0, 10);

/**
 * Makes a new branch in a temporary copy of a repository, so files being edited are never touched.
 * The branch is removed again unless something was saved on it.
 */
export async function withDraft({ root, base, branch }, work) {
  const ref = `refs/heads/${branch}`;
  const taken = await run("git", ["show-ref", "--quiet", ref], { cwd: root });
  if (taken.ok) {
    throw new Error(
      `The branch ${branch} is already there from an earlier run. Merge it, or delete it with: git branch -D ${branch}`,
    );
  }

  const temp = mkdtempSync(join(tmpdir(), "wera-"));
  const copy = join(temp, basename(root));
  const logs = join(temp, "logs");
  mkdirSync(logs);
  let branchMade = false;
  let keepBranch = false;
  let failures = 0;
  let stopped = false;

  const git = (...args) => must("git", args, { cwd: copy });

  const draft = {
    temp,
    copy,
    /** Keeps the output of something that failed, and says where. */
    saveLog(name, output) {
      const file = join(logs, `${++failures}-${name}.txt`);
      writeFileSync(file, output);
      return file;
    },
    /** Commits these paths. Resolves to false when nothing in them changed. */
    async save(paths, message) {
      await git("add", "--all", "--", ...paths);
      const same = await run("git", ["diff", "--cached", "--quiet"], {
        cwd: copy,
      });
      if (same.ok) return false;
      await git("commit", "--quiet", "-m", message);
      keepBranch = true;
      return true;
    },
    /** Opens a pull request, after which the branch lives on GitHub. */
    async openPullRequest({ into, title, body }) {
      await mustOnline("git", ["push", "--quiet", "-u", "origin", branch], {
        cwd: copy,
      });
      const file = join(temp, "description.md");
      writeFileSync(file, body);
      const names = ["--base", into, "--head", branch, "--title", title];
      const link = await mustOnline(
        "gh",
        ["pr", "create", ...names, "--body-file", file],
        { cwd: copy },
      );
      keepBranch = false;
      return link;
    },
  };

  const cleanUp = async () => {
    await stopAll();
    const git = (...args) =>
      spawnSync("git", args, { cwd: root, stdio: "ignore" });
    git("worktree", "remove", "--force", copy);
    if (branchMade && !keepBranch) git("branch", "-D", branch);
    if (failures && !stopped) console.log(`\nLogs of what failed: ${logs}`);
    else rmSync(temp, { recursive: true, force: true });
  };
  const interrupted = async () => {
    if (stopped) return;
    stopped = true;
    console.log("\nStopping…");
    await cleanUp();
    process.exit(130);
  };
  process.on("SIGINT", interrupted).on("SIGTERM", interrupted);

  try {
    const place = ["--quiet", "--no-track", "-b", branch, copy, base];
    await must("git", ["worktree", "add", ...place], { cwd: root });
    branchMade = true;
    await work(draft);
  } catch (error) {
    if (stopped) return;
    if (keepBranch) error.message += `\nThe work is saved on ${branch}.`;
    throw error;
  } finally {
    if (!stopped) await cleanUp();
    process.off("SIGINT", interrupted).off("SIGTERM", interrupted);
  }
}
