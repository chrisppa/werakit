import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { basename, dirname, join, relative } from "node:path";
import { backends, changes, types } from "./variants.mjs";

const root = join(import.meta.dirname, "..");
const starter = join(root, "starter");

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

function applyLayer(folder, layer) {
  const { remove = [], replace = [] } = changes[layer] ?? {};
  for (const path of remove) rmSync(join(folder, path), { recursive: true });

  const files = join(root, "variants", layer);
  if (existsSync(files)) cpSync(files, folder, { recursive: true });

  for (const [file, from, to] of replace) {
    replaceIn(join(folder, file), from, to);
  }
}

function addOpenSourceFiles(folder, { title, owner, email, kofi }) {
  const source = join(root, "variants/open-source");
  const year = String(new Date().getFullYear());
  const save = (path, text) => {
    mkdirSync(dirname(join(folder, path)), { recursive: true });
    writeFileSync(join(folder, path), text);
  };

  for (const entry of readdirSync(source, {
    recursive: true,
    withFileTypes: true,
  })) {
    if (!entry.isFile()) continue;
    const file = join(entry.parentPath, entry.name);
    save(
      relative(source, file),
      readFileSync(file, "utf8")
        .replaceAll("{{title}}", () => title)
        .replaceAll("{{email}}", () => email),
    );
  }

  save(
    "LICENSE",
    readFileSync(join(root, "LICENSE"), "utf8").replace(
      /^Copyright .*$/m,
      () => `Copyright (c) ${year} ${owner}`,
    ),
  );
  const conduct = readFileSync(join(root, "CODE_OF_CONDUCT.md"), "utf8");
  const contact = /\[[^\]]+\]\(mailto:[^)]+\)/;
  if (!contact.test(conduct))
    throw new Error("The code of conduct has no contact.");
  save(
    "CODE_OF_CONDUCT.md",
    conduct.replace(contact, () => `[${email}](mailto:${email})`),
  );
  if (kofi) save(".github/FUNDING.yml", `ko_fi: ${kofi}\n`);

  replaceIn(
    join(folder, "README.md"),
    "## Going live\n",
    "## Take part\n\nRead [CONTRIBUTING.md](CONTRIBUTING.md) to suggest a change, and [SECURITY.md](SECURITY.md) to report a security problem. The code is under the [MIT licence](LICENSE).\n\n## Going live\n",
  );
}

/**
 * Copies the starter into a new folder, adds the chosen type and backend, and fills in the name.
 * `openSource` is false, or `{ owner, email, kofi }`.
 */
export function createProject({
  name,
  folder,
  type = "website",
  backend = "none",
  openSource = false,
}) {
  if (!types[type]) throw new Error(`There is no type called ${type}.`);
  if (!backends[backend])
    throw new Error(`There is no backend called ${backend}.`);
  if (existsSync(folder)) throw new Error(`${folder} already exists.`);

  cpSync(starter, folder, {
    recursive: true,
    verbatimSymlinks: true,
    filter: (source) =>
      relative(starter, source) === "" || !notCopied.has(basename(source)),
  });

  for (const layer of [type, backend, `${type}+${backend}`]) {
    applyLayer(folder, layer);
  }

  const title = titleFrom(name);
  const packageFile = join(folder, "package.json");
  const settings = JSON.parse(readFileSync(packageFile, "utf8"));
  writeFileSync(
    packageFile,
    `${JSON.stringify(
      {
        ...settings,
        name,
        ...(openSource && { license: "MIT" }),
        wera: { type, backend },
      },
      null,
      2,
    )}\n`,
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
  replaceIn(
    join(folder, "AGENTS.md"),
    "- **Brand:**",
    `- **Type:** ${type}. **Backend:** ${
      {
        none: "none yet",
        "next-api": "Next.js API",
        "separate-api": "separate API",
      }[backend]
    }${backend === "none" ? "." : ". Read `docs/backend.md` before changing how data is loaded or saved."}\n- **Brand:**`,
  );
  if (openSource) addOpenSourceFiles(folder, { title, ...openSource });
  cpSync(join(folder, ".env.example"), join(folder, ".env.local"));
}
