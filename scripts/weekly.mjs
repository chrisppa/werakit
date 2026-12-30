import { spawn, spawnSync } from "node:child_process";
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parseArgs } from "node:util";
import {
  chooseVersions,
  keepWorking,
  libraryGroups,
  trustedVersions,
  waitDays,
  wentBack,
} from "../cli/libraries.mjs";
import { backends, types } from "../cli/variants.mjs";

const skill = "modern-web-guidance";
const projectsAtOnce = 3;
const wait = `--min-release-age=${waitDays}`;

const { values: options } = parseArgs({
  options: {
    "dry-run": { type: "boolean" },
    "no-pr": { type: "boolean" },
  },
});

const root = join(import.meta.dirname, "..");
const temp = mkdtempSync(join(tmpdir(), "wera-weekly-"));
const copy = join(temp, "werakit");
const starter = join(copy, "starter");
const logs = join(temp, "logs");
const original = join(temp, "original");
const tested = join(temp, "tested");
for (const folder of [logs, original, tested]) mkdirSync(folder);

const today = new Date();
const branch = `weekly/${today.toISOString().slice(0, 10)}`;

const running = new Set();

// Each program leads its own group, so the servers it starts stop with it.
function stop(child) {
  try {
    process.kill(-child.pid, "SIGTERM");
  } catch (error) {
    if (error.code !== "ESRCH") throw error;
  }
}

/** Runs a program and resolves to whether it worked and everything it printed. */
function run(command, args, { cwd = root, env = {}, minutes = 5 } = {}) {
  return new Promise((resolve) => {
    let output = "";
    const child = spawn(command, args, {
      cwd,
      env: { ...process.env, ...env },
      stdio: ["ignore", "pipe", "pipe"],
      detached: true,
    });
    running.add(child);
    const timer = setTimeout(() => {
      output += `\nStopped after ${minutes} minutes.`;
      stop(child);
    }, minutes * 60_000);
    const finish = (ok) => {
      clearTimeout(timer);
      running.delete(child);
      resolve({ ok, output });
    };
    child.stdout.on("data", (data) => (output += data));
    child.stderr.on("data", (data) => (output += data));
    child.on("error", (error) => {
      output += error.message;
      finish(false);
    });
    child.on("close", (code) => finish(code === 0));
  });
}

async function must(command, args, settings) {
  const { ok, output } = await run(command, args, settings);
  if (!ok) throw new Error(`${command} ${args.join(" ")}\n${output.trim()}`);
  return output.trim();
}

async function mustOnline(...call) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await must(...call);
    } catch (error) {
      if (attempt === 4) throw error;
      await new Promise((resolve) => setTimeout(resolve, attempt * 2000));
    }
  }
}

const npmView = async (...args) => {
  const output = await mustOnline("npm", ["view", ...args, "--json"]);
  return output && JSON.parse(output);
};

const readJson = (file) => JSON.parse(readFileSync(file, "utf8"));

async function trusted({ packageName, version }) {
  const versions = trustedVersions(
    await npmView(packageName, "versions", "time", "dist-tags"),
    today,
  );
  while (
    versions.length &&
    versions[0] !== version &&
    (await npmView(`${packageName}@${versions[0]}`, "deprecated"))
  ) {
    versions.shift();
  }
  return versions;
}

async function findUpdates() {
  const groups = libraryGroups(readJson(join(starter, "package.json")));
  const found = await Promise.all(
    groups.map(async (libraries) => ({
      name: libraries.map(({ name }) => name).join(" + "),
      libraries,
      ...chooseVersions(libraries, await Promise.all(libraries.map(trusted))),
    })),
  );
  return {
    updates: found.filter(({ update }) => update),
    bigJumps: found.filter(({ bigJump }) => bigJump),
  };
}

const indirect = { name: "Indirect libraries", indirect: true };
const libraryFiles = ["package.json", "package-lock.json"];

async function apply(updates) {
  copyLibraryFiles(original, starter);
  const file = join(starter, "package.json");
  const settings = readJson(file);
  for (const { libraries = [], update } of updates) {
    for (const { name, prefix } of libraries) {
      const list = settings.dependencies[name]
        ? settings.dependencies
        : settings.devDependencies;
      list[name] = prefix + update;
    }
  }
  writeFileSync(file, `${JSON.stringify(settings, null, 2)}\n`);

  const installed = await changeLock("install");
  if (!installed.ok || !updates.includes(indirect)) return installed;
  return updateIndirect();
}

const changeLock = (command) =>
  run("npm", [command, "--package-lock-only", "--no-audit", wait], {
    cwd: starter,
  });

let indirectWait = "";

// npm's waiting time also swaps a new release for an older one, which can undo a security fix.
async function updateIndirect() {
  const file = join(starter, "package-lock.json");
  const before = readFileSync(file, "utf8");
  const updated = await changeLock("update");
  const older = updated.ok ? wentBack(JSON.parse(before), readJson(file)) : [];
  if (older.length) {
    const count = new Set(older).size;
    indirectWait = `Indirect libraries wait for a later week, because ${count} of them would go back to an older version.`;
    writeFileSync(file, before);
  }
  return updated;
}

const kinds = Object.keys(types).flatMap((type) =>
  Object.keys(backends).map((backend) => ({ type, backend })),
);

let round = 0;

async function createAndCheck({ type, backend }, name, port) {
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
  return { ok, output, step };
}

async function checkKind(kind, port) {
  const name = `${kind.type}-${kind.backend}`;
  let result = await createAndCheck(kind, name, port);
  // A slow computer or a dropped connection fails once. A broken library fails twice.
  if (!result.ok) result = await createAndCheck(kind, name, port);

  const log = join(logs, `${round}-${name}.txt`);
  writeFileSync(log, result.output);
  return { name, ok: result.ok, step: result.step, log };
}

async function checkEveryKind() {
  round++;
  const waiting = kinds.map((kind, index) => [kind, 3300 + index * 10]);
  const results = [];
  const worker = async () => {
    while (waiting.length) results.push(await checkKind(...waiting.shift()));
  };
  await Promise.all(Array.from({ length: projectsAtOnce }, worker));
  return results.filter(({ ok }) => !ok);
}

const reasons = new Map();
const tried = new Map();

async function works(updates) {
  const key = updates.map(({ name }) => name).join();
  if (!tried.has(key)) tried.set(key, await tryUpdates(updates));
  return tried.get(key);
}

const copyLibraryFiles = (from, to) =>
  libraryFiles.forEach((file) =>
    copyFileSync(join(from, file), join(to, file)),
  );

async function tryUpdates(updates) {
  const names = updates.map(({ name }) => name).join(", ") || "no updates";
  console.log(`\nTrying ${names}`);
  const installed = await apply(updates);
  if (!installed.ok) {
    const log = join(logs, `install-${++round}.txt`);
    writeFileSync(log, installed.output);
    console.log(`  npm could not install it: ${log}`);
    reasons.set(updates.at(-1), "npm could not install it");
    return false;
  }
  const failures = await checkEveryKind();
  for (const { name, step, log } of failures) {
    console.log(`  ${name} failed at ${step}: ${log}`);
  }
  if (!failures.length) {
    console.log(`  All ${kinds.length} kinds pass`);
    copyLibraryFiles(starter, tested);
  } else {
    const [{ step }] = failures;
    reasons.set(
      updates.at(-1),
      `\`${step}\` failed in ${failures.map(({ name }) => name).join(", ")}`,
    );
  }
  return !failures.length;
}

const skillCommit = () =>
  readJson(join(starter, "skills-lock.json")).skills[skill].commit;

async function updateSkill() {
  const before = skillCommit();
  const { ok, output } = await run(
    "npx",
    ["-y", wait, "skills@latest", "update", skill, "--project", "--yes"],
    { cwd: starter, env: { DISABLE_TELEMETRY: "1" } },
  );
  if (!ok) {
    await must("git", ["restore", "."], { cwd: starter });
    await must("git", ["clean", "-fdq", "."], { cwd: starter });
    console.log(`The ${skill} skill was not updated:\n${output.trim()}`);
    return { problem: true };
  }
  const after = skillCommit();
  return after === before
    ? {}
    : {
        link: `https://github.com/GoogleChrome/${skill}/compare/${before}...${after}`,
      };
}

async function securityReport() {
  const { output } = await run(
    "npm",
    ["audit", "--json", "--package-lock-only"],
    { cwd: starter },
  );
  try {
    const problems = Object.values(JSON.parse(output).vulnerabilities);
    if (!problems.length) {
      return "npm knows of no security problems in these versions.";
    }
    const names = problems.map(({ name, severity }) => `${name} (${severity})`);
    return `**npm knows of security problems in ${names.join(", ")}.** Run \`npm audit\` in \`starter/\`.`;
  } catch {
    return "npm could not be asked about security problems. Run `npm audit` in `starter/`.";
  }
}

const row = ({ name, libraries, update }) =>
  libraries
    ? `| ${name} | ${libraries[0].version} | [${update}](https://www.npmjs.com/package/${libraries[0].packageName}/v/${update}) |`
    : `| ${name} | | newest allowed |`;

const section = (title, lines) =>
  lines.length ? `## ${title}\n\n${lines.join("\n")}\n` : "";

function description({ kept, heldBack, bigJumps, skillUpdate, security }) {
  return [
    section(
      "Updated",
      kept.length
        ? ["| Library | From | To |", "| --- | --- | --- |", ...kept.map(row)]
        : ["No libraries."],
    ),
    section("Left on the old version", [
      ...heldBack.map(
        (update) =>
          `- **${update.name}**${update.update ? ` ${update.update}` : ""}: ${reasons.get(update)}`,
      ),
      ...(indirectWait ? [`- ${indirectWait}`] : []),
    ]),
    section(
      "Big jumps for you to decide",
      bigJumps.map(
        ({ name, libraries, bigJump }) =>
          `- **${name}** ${libraries[0].version} → ${bigJump}`,
      ),
    ),
    section(
      "Skill",
      skillUpdate.link
        ? [`\`${skill}\` was updated. [See what changed](${skillUpdate.link}).`]
        : skillUpdate.problem
          ? [`\`${skill}\` could not be updated this week.`]
          : [],
    ),
    section("Checks", [
      `- All ${kinds.length} kinds of project were created and passed every check with these versions.`,
      `- The updated libraries were released at least ${waitDays} days ago.`,
      `- ${security}`,
    ]),
  ]
    .filter(Boolean)
    .join("\n");
}

let branchMade = false;
let keepBranch = false;

async function publish(body) {
  const git = (...args) => must("git", args, { cwd: copy });
  await git(
    "commit",
    "--quiet",
    "-m",
    "chore: weekly update of the libraries and skill",
  );
  keepBranch = true;
  if (options["no-pr"]) {
    console.log(`\n${body}\nSaved on the branch ${branch}. Nothing was sent.`);
    return;
  }
  await mustOnline("git", ["push", "--quiet", "-u", "origin", branch], {
    cwd: copy,
  });
  const file = join(temp, "description.md");
  writeFileSync(file, body);
  const link = await mustOnline(
    "gh",
    [
      "pr",
      "create",
      "--base",
      "main",
      "--head",
      branch,
      "--title",
      "chore: weekly update",
      "--body-file",
      file,
    ],
    { cwd: copy },
  );
  keepBranch = false;
  console.log(`\n${body}\nReady to review: ${link}`);
}

async function weekly() {
  if (!options["dry-run"] && !options["no-pr"]) {
    const open = JSON.parse(
      await mustOnline("gh", ["pr", "list", "--json", "headRefName,url"]),
    ).find(({ headRefName }) => headRefName.startsWith("weekly/"));
    if (open)
      throw new Error(`Merge or close the last update first: ${open.url}`);
  }
  await mustOnline("git", ["fetch", "--quiet", "origin", "main"]);
  await must("git", [
    "worktree",
    "add",
    "--quiet",
    "--no-track",
    "-b",
    branch,
    copy,
    "origin/main",
  ]);
  branchMade = true;
  copyLibraryFiles(starter, original);

  console.log("Looking for updates…");
  const { updates, bigJumps } = await findUpdates();
  for (const { name, libraries, update } of updates) {
    console.log(`  ${name} ${libraries[0].version} → ${update}`);
  }
  for (const { name, libraries, bigJump } of bigJumps) {
    console.log(
      `  Big jump, yours to decide: ${name} ${libraries[0].version} → ${bigJump}`,
    );
  }
  if (!updates.length) console.log("  The main libraries are up to date.");
  if (options["dry-run"]) return;

  console.log("Checking the skill and the indirect libraries…");
  const skillUpdate = await updateSkill();
  const refreshed = await apply([indirect]);
  if (!refreshed.ok) {
    indirectWait =
      "Indirect libraries were left alone, because npm could not update them.";
    copyLibraryFiles(original, starter);
    console.log(refreshed.output.trim());
  }
  const [oldLock, newLock] = [original, starter].map((folder) =>
    readFileSync(join(folder, "package-lock.json"), "utf8"),
  );
  const all = newLock === oldLock ? updates : [...updates, indirect];

  if (indirectWait) console.log(`  ${indirectWait}`);
  if (!all.length && !skillUpdate.link) {
    console.log("\nNothing to update this week.");
    return;
  }

  const allWork = await works(all);
  if (!allWork && !(await works([]))) {
    throw new Error(
      "The starter fails its checks without any new library. Fix that first.",
    );
  }
  const kept = await keepWorking(all, works);
  copyLibraryFiles(tested, starter);

  await must("git", ["add", "--all", "starter"], { cwd: copy });
  const { ok: nothingChanged } = await run(
    "git",
    ["diff", "--cached", "--quiet"],
    { cwd: copy },
  );
  if (nothingChanged) {
    console.log("\nNothing to update this week.");
    for (const update of all)
      console.log(`  Left alone: ${update.name}, ${reasons.get(update)}`);
    return;
  }
  await publish(
    description({
      kept,
      heldBack: all.filter((update) => !kept.includes(update)),
      bigJumps,
      skillUpdate,
      security: await securityReport(),
    }),
  );
}

function cleanUp(keepLogs) {
  running.forEach(stop);
  const git = (...args) =>
    spawnSync("git", args, { cwd: root, stdio: "ignore" });
  git("worktree", "remove", "--force", copy);
  if (branchMade && !keepBranch) git("branch", "-D", branch);
  if (keepLogs) {
    console.log(`\nLogs: ${logs}`);
  } else rmSync(temp, { recursive: true, force: true });
}

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => {
    cleanUp(false);
    process.exit(130);
  });
}

try {
  await weekly();
  cleanUp([...tried.values()].includes(false));
} catch (error) {
  console.error(`\n${error.message}`);
  if (keepBranch) console.error(`The update is saved on the branch ${branch}.`);
  cleanUp(tried.size > 0);
  process.exitCode = 1;
}
