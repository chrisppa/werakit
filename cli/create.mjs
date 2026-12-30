import { cpSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join, relative } from "node:path";

const starter = join(import.meta.dirname, "../starter");

const notCopied = new Set([
  "node_modules",
  ".next",
  ".env.local",
  "next-env.d.ts",
  "test-results",
  "playwright-report",
  "tsconfig.tsbuildinfo",
]);

/** Returns what is wrong with a project name, or nothing when it is fine. */
export function nameProblem(name) {
  if (!name) return "Give the project a name.";
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) {
    return "Use small letters, numbers and single dashes, like my-site.";
  }
  if (name.length > 60) return "Use 60 characters or fewer.";
}

export function titleFrom(name) {
  return name
    .split("-")
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ");
}

function replaceIn(file, from, to) {
  const text = readFileSync(file, "utf8");
  if (!text.includes(from)) throw new Error(`${file} no longer has: ${from}`);
  writeFileSync(
    file,
    text.replaceAll(from, () => to),
  );
}

/** Copies the starter into a new folder and fills in the project's name. */
export function createProject({ name, folder }) {
  if (existsSync(folder)) throw new Error(`${folder} already exists.`);

  cpSync(starter, folder, {
    recursive: true,
    verbatimSymlinks: true,
    filter: (source) =>
      relative(starter, source) === "" || !notCopied.has(basename(source)),
  });

  const title = titleFrom(name);
  replaceIn(
    join(folder, "package.json"),
    '"name": "my-site"',
    `"name": "${name}"`,
  );
  replaceIn(
    join(folder, "package-lock.json"),
    '"name": "my-site"',
    `"name": "${name}"`,
  );
  replaceIn(
    join(folder, "src/lib/site.ts"),
    'name: "My Site"',
    `name: "${title}"`,
  );
  replaceIn(join(folder, "README.md"), "# My Site", `# ${title}`);
  cpSync(join(folder, ".env.example"), join(folder, ".env.local"));
}
