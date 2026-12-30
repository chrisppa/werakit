import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  existsSync,
  lstatSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { createProject, nameProblem, titleFrom } from "../cli/create.mjs";
import { backends, types } from "../cli/variants.mjs";

const wera = join(import.meta.dirname, "../bin/wera.mjs");
let parent;
let folder;

before(() => {
  parent = mkdtempSync(join(tmpdir(), "wera-test-"));
  folder = join(parent, "corner-bakery");
  createProject({ name: "corner-bakery", folder });
});

after(() => rmSync(parent, { recursive: true, force: true }));

const read = (file) => readFileSync(join(folder, file), "utf8");

test("the name is filled in everywhere", () => {
  assert.equal(JSON.parse(read("package.json")).name, "corner-bakery");
  const lock = JSON.parse(read("package-lock.json"));
  assert.equal(lock.name, "corner-bakery");
  assert.equal(lock.packages[""].name, "corner-bakery");
  assert.match(read("src/lib/site.ts"), /name: "Corner Bakery"/);
  assert.match(read("README.md"), /^# Corner Bakery/);
});

test("hidden files, settings and the linked skills come along", () => {
  for (const file of [
    ".gitignore",
    ".github/workflows/checks.yml",
    ".env.local",
  ]) {
    assert.ok(existsSync(join(folder, file)), file);
  }
  for (const name of readdirSync(join(folder, ".agents/skills"))) {
    const skill = join(folder, ".claude/skills", name);
    assert.ok(lstatSync(skill).isSymbolicLink(), name);
    assert.ok(existsSync(join(skill, "SKILL.md")), name);
  }
});

test("installed libraries and build output are left behind", () => {
  const files = readdirSync(folder);
  for (const name of ["node_modules", ".next", "test-results"]) {
    assert.ok(!files.includes(name), name);
  }
});

test("an existing folder is never written over", () => {
  assert.throws(
    () => createProject({ name: "corner-bakery", folder }),
    /already exists/,
  );
});

test("names that would break npm or a folder are refused", () => {
  assert.equal(nameProblem("site-2"), undefined);
  for (const name of ["", "My Site", "../up", "a--b", "-a", "a".repeat(61)]) {
    assert.ok(nameProblem(name), name);
  }
});

test("a title is made from the name", () => {
  assert.equal(titleFrom("my-new-site"), "My New Site");
});

test("a bad command explains itself and fails", () => {
  for (const args of [["nope"], ["new", "a", "b"], ["new", "a", "--what"]]) {
    const { status, stderr } = spawnSync(process.execPath, [wera, ...args], {
      cwd: parent,
      encoding: "utf8",
    });
    assert.equal(status, 1);
    assert.match(stderr, /wera new <name>/);
  }
});

test("every type works with every backend", () => {
  for (const type of Object.keys(types)) {
    for (const backend of Object.keys(backends)) {
      const name = `${type}-${backend}`;
      const made = join(parent, name);
      createProject({ name, folder: made, type, backend });
      const has = (file) => existsSync(join(made, file));

      assert.deepEqual(
        JSON.parse(readFileSync(join(made, "package.json"), "utf8")).wera,
        { type, backend },
      );
      assert.equal(has("src/services/tasks.ts"), type === "dashboard", name);
      assert.equal(has("src/services/contact.ts"), type === "website", name);
      assert.equal(has("src/lib/http.ts"), backend === "next-api", name);
      assert.equal(has("src/lib/api-client.ts"), backend === "separate-api");
      assert.equal(has("docs/backend.md"), backend !== "none", name);
      assert.equal(
        readFileSync(join(made, ".env.local"), "utf8").includes("API_URL="),
        backend === "separate-api",
      );
    }
  }
});

test("licence files are added only when asked, with the owner's details", () => {
  assert.ok(!existsSync(join(folder, "LICENSE")));

  const made = join(parent, "shared-tool");
  createProject({
    name: "shared-tool",
    folder: made,
    openSource: { owner: "Ada $& Co", email: "ada@example.com", kofi: "ada" },
  });
  const text = (file) => readFileSync(join(made, file), "utf8");

  assert.match(text("LICENSE"), /^Copyright \(c\) \d{4} Ada \$& Co$/m);
  assert.match(text("SECURITY.md"), /mailto:ada@example\.com/);
  assert.match(text("CODE_OF_CONDUCT.md"), /mailto:ada@example\.com/);
  assert.equal(text(".github/FUNDING.yml"), "ko_fi: ada\n");
  assert.equal(JSON.parse(text("package.json")).license, "MIT");

  for (const entry of readdirSync(made, {
    recursive: true,
    withFileTypes: true,
  })) {
    if (!entry.isFile() || !/\.(md|yml)$|^LICENSE$/.test(entry.name)) continue;
    const file = join(entry.parentPath, entry.name);
    if (file.includes(".agents")) continue;
    assert.doesNotMatch(
      readFileSync(file, "utf8"),
      /chrisppa|\{\{\w+\}\}/i,
      file,
    );
  }
});

test("options that don't exist are refused before anything is created", () => {
  for (const args of [
    ["--type", "blog"],
    ["--backend", "php"],
    ["--open-source", "--owner", "Ada", "--email", "nope"],
  ]) {
    const { status } = spawnSync(
      process.execPath,
      [wera, "new", "x", ...args],
      {
        cwd: parent,
      },
    );
    assert.equal(status, 1);
    assert.ok(!existsSync(join(parent, "x")));
  }
});
