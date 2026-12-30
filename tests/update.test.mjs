import assert from "node:assert/strict";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readlinkSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, test } from "node:test";
import { updateRules, withSharedRules } from "../cli/rules.mjs";
import { projectChecks } from "../cli/update.mjs";

let folder;
beforeEach(() => (folder = mkdtempSync(join(tmpdir(), "wera-update-"))));
afterEach(() => rmSync(folder, { recursive: true, force: true }));

const read = (file) => readFileSync(join(folder, file), "utf8");
const shared = (text) =>
  `<!-- wera:shared:start -->\n${text}\n<!-- wera:shared:end -->`;

test("only the shared part of the rules is replaced", () => {
  const mine = `Before\n\n${shared("old")}\n\n# This project\n\n- Mine costs $& more.\n`;
  assert.equal(
    withSharedRules(mine, `${shared("new $&")}\n\n# This project\n\nSample`),
    mine.replace("old", () => "new $&"),
  );
});

test("an older project keeps its own rules below the shared ones", () => {
  const text = withSharedRules("# My rules\n", shared("new"));
  assert.ok(text.startsWith(shared("new")));
  assert.match(text, /Started before WeraKit/);
  assert.ok(text.endsWith("\n\n# My rules\n"));
  assert.equal(withSharedRules(text, shared("new")), text);
});

test("skills are added and linked, and the project's own are left alone", () => {
  mkdirSync(join(folder, ".agents/skills/mine"), { recursive: true });
  writeFileSync(join(folder, ".agents/skills/mine/SKILL.md"), "mine");
  mkdirSync(join(folder, ".claude/skills/ship-pr"), { recursive: true });
  writeFileSync(join(folder, ".claude/skills/ship-pr/SKILL.md"), "own copy");
  writeFileSync(
    join(folder, "skills-lock.json"),
    JSON.stringify({ version: 2, skills: { mine: { commit: "1" } } }),
  );

  const notes = updateRules(folder);

  assert.equal(read(".agents/skills/mine/SKILL.md"), "mine");
  assert.equal(read(".claude/skills/ship-pr/SKILL.md"), "own copy");
  assert.match(notes.join(), /ship-pr/);
  assert.equal(
    readlinkSync(join(folder, ".claude/skills/review-mr")),
    "../../.agents/skills/review-mr",
  );
  assert.deepEqual(Object.keys(JSON.parse(read("skills-lock.json")).skills), [
    "mine",
    "modern-web-guidance",
  ]);
  assert.equal(read("CLAUDE.md"), "@AGENTS.md\n");
});

test("running it again changes nothing", () => {
  updateRules(folder);
  const files = ["AGENTS.md", "CLAUDE.md", "skills-lock.json"];
  const before = files.map(read);
  assert.deepEqual(updateRules(folder), []);
  assert.deepEqual(files.map(read), before);
  assert.ok(existsSync(join(folder, ".agents/licenses")));
});

test("a project is tested with its own check, or with whatever it has", () => {
  const names = (settings) => projectChecks(settings).map(({ name }) => name);
  assert.deepEqual(names({ scripts: { check: "x", lint: "x" } }), ["check"]);
  assert.deepEqual(
    names({
      scripts: { dev: "x", lint: "x", build: "x" },
      devDependencies: { typescript: "^5" },
    }),
    ["build", "types", "lint"],
  );
  assert.deepEqual(names({}), []);
});
