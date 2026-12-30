import { existsSync, readdirSync, symlinkSync } from "node:fs";
import { join } from "node:path";
import { isoDay, withDraft } from "./draft.mjs";
import { waitDays } from "./libraries.mjs";
import { ruleFiles, updateRules } from "./rules.mjs";
import { must, mustOnline, run } from "./run.mjs";
import {
  applyUpdates,
  findUpdates,
  libraryFiles,
  librarySections,
  readJson,
  section,
  securityLine,
  securityProblems,
} from "./updates.mjs";

const branch = `wera/update-${isoDay}`;

/** Which commands show that a project still works. */
export function projectChecks({ scripts = {}, devDependencies = {} }) {
  const script = (name) => ({ name, command: ["npm", "run", name] });
  if (scripts.check) return [script("check")];
  const types = scripts.typecheck
    ? [script("typecheck")]
    : devDependencies.typescript
      ? [{ name: "types", command: ["npx", "--no", "tsc", "--noEmit"] }]
      : [];
  const present = (names) => names.filter((name) => scripts[name]).map(script);
  // The build comes first, because it writes the page types that the type check reads.
  return [...present(["build"]), ...types, ...present(["lint", "test"])];
}

async function runCheck({ name, command: [program, ...args] }, cwd) {
  const settings = {
    cwd,
    minutes: 15,
    env: { CI: "true", E2E_PORT: "3390" },
  };
  // A slow computer or a dropped connection fails once. A broken library fails twice.
  const first = await run(program, args, settings);
  return { name, ...(first.ok ? first : await run(program, args, settings)) };
}

async function install(folder) {
  const { ok, output } = await run("npm", ["ci", "--no-audit", "--no-fund"], {
    cwd: folder,
    minutes: 10,
  });
  return { name: "npm ci", ok, output };
}

/** Runs the checks one by one, and prints and returns those that fail. */
async function failingChecks(checks, folder, draft) {
  const installed = await install(folder);
  const results = [installed];
  if (installed.ok) {
    for (const check of checks) results.push(await runCheck(check, folder));
  }
  const failures = results.filter(({ ok }) => !ok);
  for (const { name, output } of failures) {
    const file = draft.saveLog(name.replaceAll(" ", "-"), output);
    console.log(`  ${name} failed: ${file}`);
  }
  if (!failures.length) {
    console.log(`  Passed: ${checks.map(({ name }) => name).join(", ")}`);
  }
  return failures.map(({ name }) => name);
}

async function whereToStart(root, wanted) {
  const git = (...args) => run("git", args, { cwd: root });
  const remotes = await must("git", ["remote"], { cwd: root });
  if (!remotes.split("\n").includes("origin")) {
    return (
      wanted ?? (await must("git", ["branch", "--show-current"], { cwd: root }))
    );
  }
  await mustOnline("git", ["fetch", "--quiet", "origin"], { cwd: root });
  const main = await git("symbolic-ref", "--short", "refs/remotes/origin/HEAD");
  const names = wanted
    ? [wanted]
    : [
        "develop",
        "dev",
        main.ok && main.output.trim().replace("origin/", ""),
        "main",
      ];
  for (const name of names.filter(Boolean)) {
    const found = await git(
      "rev-parse",
      "--verify",
      "--quiet",
      `origin/${name}`,
    );
    if (found.ok) return `origin/${name}`;
  }
  throw new Error(
    `origin has no branch called ${names.filter(Boolean).join(" or ")}. Choose one with --base.`,
  );
}

async function updateDraft(draft, { root, base, options }) {
  const { copy } = draft;
  for (const name of readdirSync(root)) {
    const secret = /^\.env(\..+)?$/.test(name) && !existsSync(join(copy, name));
    if (secret) symlinkSync(join(root, name), join(copy, name));
  }

  console.log("Looking for updates…");
  const { updates, bigJumps } = await findUpdates(copy);
  if (options["dry-run"]) return;

  const checks = projectChecks(readJson(join(copy, "package.json")));
  if (!checks.length)
    throw new Error(
      "This project has no build or checks to test an update with.",
    );
  const problemsBefore = await securityProblems(copy);

  console.log("\nChecking the project before any change");
  const failing = await failingChecks(checks, copy, draft);
  const usable = checks.filter(({ name }) => !failing.includes(name));
  if (failing.includes("npm ci") || !usable.length) {
    throw new Error(
      "The project fails its checks before any update. Fix that first.",
    );
  }

  const notes = updateRules(copy);
  const result = await applyUpdates({
    folder: copy,
    updates,
    draft,
    alwaysCheck: true,
    check: async () => {
      const [failed] = await failingChecks(usable, copy, draft);
      return failed && `\`${failed}\` failed`;
    },
  });

  const saved = await draft.save(
    [...libraryFiles, ...ruleFiles],
    "chore: update the libraries and shared rules",
  );
  if (!saved) {
    console.log("\nEverything is up to date.");
    return;
  }

  const problems = await securityProblems(copy);
  const body = [
    ...librarySections({ ...result, bigJumps }),
    section("Rules and skills", [
      "- The shared rules in `AGENTS.md` and the skills in `.agents/skills` match the newest WeraKit.",
      ...notes.map((note) => `- ${note}`),
    ]),
    section("Checks", [
      `- Passed with these versions: ${usable.map(({ name }) => `\`${name}\``).join(", ")}.`,
      ...(failing.length
        ? [
            `- Already failing before the update, so not used: ${failing.map((name) => `\`${name}\``).join(", ")}.`,
          ]
        : []),
      `- The updated libraries were released at least ${waitDays} days ago.`,
      ...(problemsBefore?.length
        ? [
            `- Libraries with known security problems: ${problemsBefore.length} before, ${problems?.length ?? "unknown"} after.`,
          ]
        : []),
      `- ${securityLine(problems)}`,
      "- Try the main things a visitor does before merging, such as signing in and sending a form.",
    ]),
  ]
    .filter(Boolean)
    .join("\n");
  console.log(`\n${body}`);

  if (!options.pr) {
    console.log(`Saved on the branch ${branch}. Your own files were not touched. To try it:
  git switch ${branch} && npm ci && npm run dev`);
    return;
  }
  const link = await draft.openPullRequest({
    into: base.replace("origin/", ""),
    title: "chore: update the libraries and shared rules",
    body,
  });
  console.log(`Ready to review: ${link}`);
}

/** Updates the project in a folder, on a new branch. */
export async function updateProject(folder, options) {
  const top = await run("git", ["rev-parse", "--show-toplevel"], {
    cwd: folder,
  });
  const root = top.output.trim();
  if (existsSync(join(root, "starter")) && existsSync(join(root, "variants"))) {
    throw new Error("This is WeraKit itself. Use npm run weekly here.");
  }
  if (!top.ok || !libraryFiles.every((file) => existsSync(join(root, file)))) {
    throw new Error("Run this inside a project that uses Git and npm.");
  }
  for (const key of ["user.name", "user.email"]) {
    const known = await run("git", ["config", key], { cwd: root });
    if (!known.ok)
      throw new Error(
        `Git doesn't know your ${key} yet. Set it with: git config --global ${key} "…"`,
      );
  }
  const base = await whereToStart(root, options.base);
  console.log(`Starting from ${base}, on the new branch ${branch}`);
  await withDraft({ root, base, branch }, (draft) =>
    updateDraft(draft, { root, base, options }),
  );
}
