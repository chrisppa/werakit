import {
  copyFileSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { today } from "./draft.mjs";
import {
  chooseVersions,
  keepWorking,
  libraryGroups,
  trustedVersions,
  waitDays,
  wentBack,
} from "./libraries.mjs";
import { mustOnline, run } from "./run.mjs";

export const libraryFiles = ["package.json", "package-lock.json"];

export const readJson = (file) => JSON.parse(readFileSync(file, "utf8"));

const copyLibraryFiles = (from, to) =>
  libraryFiles.forEach((file) =>
    copyFileSync(join(from, file), join(to, file)),
  );

const npmView = async (...args) => {
  const output = await mustOnline("npm", ["view", ...args, "--json"]);
  return output && JSON.parse(output);
};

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

/** Finds and prints what is new for the project in a folder. */
export async function findUpdates(folder) {
  const [settings, lock] = libraryFiles.map((file) =>
    readJson(join(folder, file)),
  );
  const found = await Promise.all(
    libraryGroups(settings, lock).map(async (libraries) => ({
      name: libraries.map(({ name }) => name).join(" + "),
      libraries,
      ...chooseVersions(libraries, await Promise.all(libraries.map(trusted))),
    })),
  );
  const updates = found.filter(({ update }) => update);
  const bigJumps = found.filter(({ bigJump }) => bigJump);

  for (const { name, libraries, update } of updates) {
    console.log(`  ${name} ${libraries[0].version} → ${update}`);
  }
  if (!updates.length) console.log("  The main libraries are up to date.");
  for (const { name, libraries, bigJump } of bigJumps) {
    console.log(
      `  Big jump, yours to decide: ${name} ${libraries[0].version} → ${bigJump}`,
    );
  }
  return { updates, bigJumps };
}

const indirect = { name: "Indirect libraries" };

/**
 * Applies the updates that pass and leaves the folder with exactly the versions that were tested.
 * `check` tries the folder as it is, and resolves to nothing or to the reason it failed.
 */
export async function applyUpdates({
  folder,
  updates,
  draft,
  check,
  alwaysCheck,
}) {
  const original = mkdtempSync(join(draft.temp, "original-"));
  const tested = mkdtempSync(join(draft.temp, "tested-"));
  copyLibraryFiles(folder, original);
  let indirectWait = "";

  const changeLock = (command) =>
    run(
      "npm",
      [
        command,
        "--package-lock-only",
        "--no-audit",
        `--min-release-age=${waitDays}`,
      ],
      { cwd: folder },
    );

  // npm's waiting time also swaps a new release for an older one, which can undo a security fix.
  async function updateIndirect() {
    const file = join(folder, "package-lock.json");
    const before = readFileSync(file, "utf8");
    const updated = await changeLock("update");
    const older = updated.ok
      ? wentBack(JSON.parse(before), readJson(file))
      : [];
    if (older.length) {
      const count = new Set(older).size;
      indirectWait = `Indirect libraries wait for a later week, because ${count} of them would go back to an older version.`;
      writeFileSync(file, before);
    }
    return updated;
  }

  async function apply(list) {
    copyLibraryFiles(original, folder);
    const file = join(folder, "package.json");
    const settings = readJson(file);
    for (const { libraries = [], update } of list) {
      for (const { name, prefix } of libraries) {
        const place = settings.dependencies?.[name]
          ? settings.dependencies
          : settings.devDependencies;
        place[name] = prefix + update;
      }
    }
    writeFileSync(file, `${JSON.stringify(settings, null, 2)}\n`);
    const installed = await changeLock("install");
    if (!installed.ok || !list.includes(indirect)) return installed;
    return updateIndirect();
  }

  const reasons = new Map();
  const tried = new Map();

  async function attempt(list) {
    console.log(
      `\nTrying ${list.map(({ name }) => name).join(", ") || "no updates"}`,
    );
    const installed = await apply(list);
    if (!installed.ok) {
      console.log(
        `  npm could not install it: ${draft.saveLog("install", installed.output)}`,
      );
    }
    const reason = installed.ok ? await check() : "npm could not install it";
    if (reason) reasons.set(list.at(-1), reason);
    else copyLibraryFiles(folder, tested);
    return !reason;
  }

  async function works(list) {
    const key = list.map(({ name }) => name).join();
    if (!tried.has(key)) tried.set(key, await attempt(list));
    return tried.get(key);
  }

  const refreshed = await apply([indirect]);
  if (!refreshed.ok) {
    indirectWait =
      "Indirect libraries were left alone, because npm could not update them.";
    copyLibraryFiles(original, folder);
    console.log(refreshed.output.trim());
  }
  const [oldLock, newLock] = [original, folder].map((place) =>
    readFileSync(join(place, "package-lock.json"), "utf8"),
  );
  const all = newLock === oldLock ? updates : [...updates, indirect];
  if (indirectWait) console.log(`  ${indirectWait}`);
  if (!all.length && !alwaysCheck) {
    copyLibraryFiles(original, folder);
    return { kept: [], heldBack: [], indirectWait };
  }

  if (!(await works(all)) && !(await works([]))) {
    throw new Error("The checks fail without any new library. Fix that first.");
  }
  const kept = await keepWorking(all, works);
  copyLibraryFiles(tested, folder);
  return {
    kept,
    heldBack: all
      .filter((update) => !kept.includes(update))
      .map((update) => ({ ...update, reason: reasons.get(update) })),
    indirectWait,
  };
}

export async function securityProblems(folder) {
  const { output } = await run(
    "npm",
    ["audit", "--json", "--package-lock-only"],
    { cwd: folder },
  );
  try {
    return Object.values(JSON.parse(output).vulnerabilities);
  } catch {
    return undefined;
  }
}

export function securityLine(problems) {
  if (!problems) {
    return "npm could not be asked about security problems. Run `npm audit`.";
  }
  if (!problems.length) {
    return "npm knows of no security problems in these versions.";
  }
  const names = problems.map(({ name, severity }) => `${name} (${severity})`);
  return `**npm knows of security problems in ${names.join(", ")}.** Run \`npm audit\` to read about them.`;
}

export const section = (title, lines) =>
  lines.length ? `## ${title}\n\n${lines.join("\n")}\n` : "";

const row = ({ name, libraries, update }) =>
  libraries
    ? `| ${name} | ${libraries[0].version} | [${update}](https://www.npmjs.com/package/${libraries[0].packageName}/v/${update}) |`
    : `| ${name} | | newest allowed |`;

/** The parts of a pull request description that every update shares. */
export const librarySections = ({ kept, heldBack, bigJumps, indirectWait }) => [
  section(
    "Updated",
    kept.length
      ? ["| Library | From | To |", "| --- | --- | --- |", ...kept.map(row)]
      : ["No libraries."],
  ),
  section("Left on the old version", [
    ...heldBack.map(
      ({ name, update, reason }) =>
        `- **${name}**${update ? ` ${update}` : ""}: ${reason}`,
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
];
