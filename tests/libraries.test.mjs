import assert from "node:assert/strict";
import { test } from "node:test";
import {
  chooseVersions,
  keepWorking,
  libraryGroups,
  readSpec,
  trustedVersions,
  wentBack,
} from "../cli/libraries.mjs";

const now = Date.parse("2026-12-30T12:00:00Z");
const published = (versions, latest) => ({
  versions: Object.keys(versions),
  time: versions,
  "dist-tags": { latest },
});
const choose = (current, trusted) =>
  chooseVersions([readSpec("some-library", current, current)], [trusted]);

test("a release waits seven days", () => {
  const library = published(
    {
      "1.0.0": "2026-11-01T00:00:00Z",
      "1.1.0": "2026-12-23T12:00:00Z",
      "1.2.0": "2026-12-23T12:00:01Z",
    },
    "1.2.0",
  );
  assert.deepEqual(trustedVersions(library, now), ["1.1.0", "1.0.0"]);
});

test("previews, withdrawn releases and versions past latest are skipped", () => {
  const old = "2026-01-01T00:00:00Z";
  const library = published(
    { "1.9.0": old, "1.10.0": old, "2.0.0-beta.1": old, "2.0.0": old },
    "1.10.0",
  );
  library.time["1.11.0"] = old;
  assert.deepEqual(trustedVersions(library, now), ["1.10.0", "1.9.0"]);
});

test("a library with one version is read correctly", () => {
  const library = published({ "0.0.1": "2022-01-01T00:00:00Z" }, "0.0.1");
  library.versions = "0.0.1";
  assert.deepEqual(trustedVersions(library, now), ["0.0.1"]);
});

test("a big jump is listed and the safe update is still taken", () => {
  assert.deepEqual(choose("1.2.0", ["2.0.0", "1.3.0", "1.2.0"]), {
    update: "1.3.0",
    bigJump: "2.0.0",
  });
  assert.deepEqual(choose("0.8.1", ["0.9.0", "0.8.2", "0.8.1"]), {
    update: "0.8.2",
    bigJump: "0.9.0",
  });
});

test("nothing newer means no update, even when ours is still under a week old", () => {
  const none = { update: undefined, bigJump: undefined };
  assert.deepEqual(choose("1.3.0", ["1.3.0", "1.2.0"]), none);
  assert.deepEqual(choose("1.3.0", ["1.2.0"]), none);
});

test("libraries released together move to a version they all have", () => {
  const installed = { version: "19.3.1" };
  const [react] = libraryGroups(
    { dependencies: { react: "19.3.1", "react-dom": "^19" } },
    {
      packages: {
        "node_modules/react": installed,
        "node_modules/react-dom": installed,
      },
    },
  );
  assert.equal(react.length, 2);
  const { update } = chooseVersions(react, [
    ["19.3.3", "19.3.2", "19.3.1"],
    ["19.3.2", "19.3.1"],
  ]);
  assert.equal(update, "19.3.2");
});

test("renamed packages are looked up by their real name", () => {
  const spec = "npm:@typescript/typescript6@6.0.2";
  assert.deepEqual(readSpec("typescript", spec, "6.0.2"), {
    name: "typescript",
    packageName: "@typescript/typescript6",
    prefix: "npm:@typescript/typescript6@",
    version: "6.0.2",
  });
});

test("a range keeps its style and starts from what is installed", () => {
  const { prefix, version } = readSpec("tailwindcss", "^4", "4.3.0");
  assert.deepEqual([prefix, version], ["^", "4.3.0"]);
  assert.equal(readSpec("mine", "file:../mine", "1.0.0"), undefined);
  assert.equal(readSpec("missing", "^1.0.0", undefined), undefined);
});

test("Node's types follow the Node version, so a newer one is not suggested", () => {
  const types = readSpec("@types/node", "^24", "24.19.5");
  assert.deepEqual(chooseVersions([types], [["26.6.12", "24.20.0"]]), {
    update: "24.20.0",
    bigJump: undefined,
  });
});

test("only the updates that break something are held back", async () => {
  const works = async (list) => !list.includes("c") && !list.includes("f");
  const kept = await keepWorking(["a", "b", "c", "d", "e", "f"], works);
  assert.deepEqual(kept, ["a", "b", "d", "e"]);
});

test("of two updates that clash, the first is kept", async () => {
  const works = async (list) => !(list.includes("a") && list.includes("d"));
  assert.deepEqual(await keepWorking(["a", "b", "c", "d"], works), [
    "a",
    "b",
    "c",
  ]);
});

test("a library that moved to an older version is noticed", () => {
  const lock = (versions) => ({
    packages: Object.fromEntries(
      Object.entries(versions).map(([path, version]) => [path, { version }]),
    ),
  });
  const before = lock({
    "": "1.0.0",
    "node_modules/minimatch": "11.0.31",
    "node_modules/a/node_modules/@scope/b": "2.0.0",
    "node_modules/c": "1.0.0",
  });
  const after = lock({
    "": "0.1.0",
    "node_modules/minimatch": "11.0.22",
    "node_modules/a/node_modules/@scope/b": "1.9.9",
    "node_modules/c": "1.0.1",
    "node_modules/new": "0.1.0",
  });
  assert.deepEqual(wentBack(before, after), ["minimatch", "@scope/b"]);
});
