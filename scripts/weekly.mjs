import { mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { isoDay, withDraft } from "../cli/draft.mjs";
import { waitDays } from "../cli/libraries.mjs";
import { must, mustOnline, run } from "../cli/run.mjs";
import {
  applyUpdates,
  findUpdates,
  librarySections,
  readJson,
  section,
  securityLine,
  securityProblems,
} from "../cli/updates.mjs";
import { backends, types } from "../cli/variants.mjs";

const skill = "modern-web-guidance";
const projectsAtOnce = 3;
const branch = `weekly/${isoDay}`;
const root = join(import.meta.dirname, "..");

const { values: options } = parseArgs({
  options: {
    "dry-run": { type: "boolean" },
    "no-pr": { type: "boolean" },
  },
});

const kinds = Object.keys(types).flatMap((type) =>
  Object.keys(backends).map((backend) => ({ type, backend })),
);

async function createAndCheck({ type, backend }, name, port, { temp, copy }) {
  const parent = mkdtempSync(join(temp, `${name}-`));
  const choices = ["--type", type, "--backend", backend, "--no-checks"];
  const created = await run(
    "node",
    [join(copy, "bin/wera.mjs"), "new", name, ...choices],
    { cwd: parent, minutes: 10 },
  );
  const { ok, output } = created.ok
    ? await run("npm", ["run", "check"], {
        cwd: join(parent, name),
        minutes: 10,
        // npm names each check at this level, even if this script was run silently.
        env: { E2E_PORT: port, npm_config_loglevel: "notice" },
      })
    : created;
  rmSync(parent, { recursive: true, force: true });

  const step = created.ok
    ? [...output.matchAll(/^> \S+@\S+ (\S+)$/gm)].at(-1)?.[1]
    : "install";
  return { name, ok, output, step };
}

async function checkEveryKind(draft) {
  const waiting = kinds.map((kind, index) => [kind, 3300 + index * 10]);
  const failures = [];
  const worker = async () => {
    while (waiting.length) {
      const [kind, port] = waiting.shift();
      const name = `${kind.type}-${kind.backend}`;
      // A slow computer or a dropped connection fails once. A broken library fails twice.
      let result = await createAndCheck(kind, name, port, draft);
      if (!result.ok) result = await createAndCheck(kind, name, port, draft);
      if (!result.ok) failures.push(result);
    }
  };
  await Promise.all(Array.from({ length: projectsAtOnce }, worker));

  for (const { name, step, output } of failures) {
    console.log(`  ${name} failed at ${step}: ${draft.saveLog(name, output)}`);
  }
  if (failures.length) {
    return `\`${failures[0].step}\` failed in ${failures.map(({ name }) => name).join(", ")}`;
  }
  console.log(`  All ${kinds.length} kinds pass`);
}

async function updateSkill(starter) {
  const commit = () =>
    readJson(join(starter, "skills-lock.json")).skills[skill].commit;
  const before = commit();
  const { ok, output } = await run(
    "npx",
    [
      "-y",
      `--min-release-age=${waitDays}`,
      "skills@latest",
      "update",
      skill,
      "--project",
      "--yes",
    ],
    { cwd: starter, env: { DISABLE_TELEMETRY: "1" } },
  );
  if (!ok) {
    await must("git", ["restore", "."], { cwd: starter });
    await must("git", ["clean", "-fdq", "."], { cwd: starter });
    console.log(`The ${skill} skill was not updated:\n${output.trim()}`);
    return [`\`${skill}\` could not be updated this week.`];
  }
  const after = commit();
  if (after === before) return [];
  const changes = `https://github.com/GoogleChrome/${skill}/compare/${before}...${after}`;
  return [`\`${skill}\` was updated. [See what changed](${changes}).`];
}

async function weekly(draft) {
  const starter = join(draft.copy, "starter");
  console.log("Looking for updates…");
  const { updates, bigJumps } = await findUpdates(starter);
  if (options["dry-run"]) return;

  console.log("Checking the skill and the indirect libraries…");
  const skillLines = await updateSkill(starter);
  const result = await applyUpdates({
    folder: starter,
    updates,
    draft,
    check: () => checkEveryKind(draft),
    alwaysCheck: skillLines.length > 0,
  });

  const saved = await draft.save(
    ["starter"],
    "chore: weekly update of the libraries and skill",
  );
  if (!saved) {
    console.log("\nNothing to update this week.");
    for (const { name, reason } of result.heldBack) {
      console.log(`  Left alone: ${name}, ${reason}`);
    }
    return;
  }

  const body = [
    ...librarySections({ ...result, bigJumps }),
    section("Skill", skillLines),
    section("Checks", [
      `- All ${kinds.length} kinds of project were created and passed every check with these versions.`,
      `- The updated libraries were released at least ${waitDays} days ago.`,
      `- ${securityLine(await securityProblems(starter))}`,
    ]),
  ]
    .filter(Boolean)
    .join("\n");
  console.log(`\n${body}`);
  if (options["no-pr"]) {
    console.log(`Saved on the branch ${branch}. Nothing was sent.`);
    return;
  }
  const link = await draft.openPullRequest({
    into: "main",
    title: "chore: weekly update",
    body,
  });
  console.log(`Ready to review: ${link}`);
}

try {
  if (!options["dry-run"] && !options["no-pr"]) {
    const open = JSON.parse(
      await mustOnline("gh", ["pr", "list", "--json", "headRefName,url"], {
        cwd: root,
      }),
    ).find(({ headRefName }) => headRefName.startsWith("weekly/"));
    if (open)
      throw new Error(`Merge or close the last update first: ${open.url}`);
  }
  await mustOnline("git", ["fetch", "--quiet", "origin", "main"], {
    cwd: root,
  });
  await withDraft({ root, base: "origin/main", branch }, weekly);
} catch (error) {
  console.error(`\n${error.message}`);
  process.exitCode = 1;
}
