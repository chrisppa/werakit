import {
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";

const starter = join(import.meta.dirname, "../starter");
const shared = /<!-- wera:shared:start -->[\s\S]*?<!-- wera:shared:end -->/;

const olderProject = `# This project

- **Started before WeraKit:** where the shared rules name a folder, page or command that this project doesn't have, follow what is already here.`;

/** Puts the newest shared rules into the text of an AGENTS.md and leaves the rest alone. */
export function withSharedRules(text, newest) {
  const [rules] = newest.match(shared);
  if (shared.test(text)) return text.replace(shared, () => rules);
  return `${[rules, olderProject, text.trim()].filter(Boolean).join("\n\n")}\n`;
}

const read = (file, missing = "") =>
  existsSync(file) ? readFileSync(file, "utf8") : missing;

const exists = (path) => lstatSync(path, { throwIfNoEntry: false });

function updateSkills(folder) {
  const names = readdirSync(join(starter, ".agents/skills"));
  const kept = [];
  for (const place of [".agents/skills", ".claude/skills"]) {
    mkdirSync(join(folder, place), { recursive: true });
  }
  for (const name of names) {
    const files = join(folder, ".agents/skills", name);
    rmSync(files, { recursive: true, force: true });
    cpSync(join(starter, ".agents/skills", name), files, { recursive: true });

    const link = join(folder, ".claude/skills", name);
    if (!exists(link)) symlinkSync(`../../.agents/skills/${name}`, link);
    else if (!exists(link).isSymbolicLink()) kept.push(name);
  }
  cpSync(join(starter, ".agents/licenses"), join(folder, ".agents/licenses"), {
    recursive: true,
  });

  const lockFile = join(folder, "skills-lock.json");
  const newest = JSON.parse(read(join(starter, "skills-lock.json")));
  const own = JSON.parse(read(lockFile, "{}"));
  writeFileSync(
    lockFile,
    `${JSON.stringify({ ...newest, skills: { ...own.skills, ...newest.skills } }, null, 2)}\n`,
  );
  return kept;
}

export const ruleFiles = [
  "AGENTS.md",
  "CLAUDE.md",
  "skills-lock.json",
  ".agents",
  ".claude/skills",
];

/** Brings a project's shared rules and skills up to date. Returns notes for the person. */
export function updateRules(folder) {
  const rulesFile = join(folder, "AGENTS.md");
  writeFileSync(
    rulesFile,
    withSharedRules(read(rulesFile), read(join(starter, "AGENTS.md"))),
  );
  const notes = updateSkills(folder).map(
    (name) =>
      `\`.claude/skills/${name}\` is this project's own copy, so it was left alone.`,
  );

  const claudeFile = join(folder, "CLAUDE.md");
  if (!existsSync(claudeFile)) writeFileSync(claudeFile, "@AGENTS.md\n");
  else if (!read(claudeFile).includes("@AGENTS.md")) {
    notes.push(
      "Add the line `@AGENTS.md` to `CLAUDE.md`, so Claude reads the shared rules.",
    );
  }
  return notes;
}
