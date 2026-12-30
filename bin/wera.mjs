#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const repository = "https://github.com/chrisppa/werakit.git";
const checkout = join(import.meta.dirname, "..");

function run(command, args) {
  return spawnSync(command, args, { stdio: "inherit" }).status ?? 1;
}

// This file stays tiny and fetches the rest, so an old install still uses the newest starter.
if (existsSync(join(checkout, "starter"))) {
  process.exitCode = run(process.execPath, [
    join(checkout, "cli/main.mjs"),
    ...process.argv.slice(2),
  ]);
} else {
  const download = mkdtempSync(join(tmpdir(), "werakit-"));
  try {
    console.log("Getting the newest WeraKit…");
    if (run("git", ["clone", "--quiet", "--depth=1", repository, download])) {
      console.error(
        "Couldn't download WeraKit. Check your internet connection, and that this computer is signed in to GitHub (gh auth login).",
      );
      process.exitCode = 1;
    } else {
      process.exitCode = run(process.execPath, [
        join(download, "cli/main.mjs"),
        ...process.argv.slice(2),
      ]);
    }
  } finally {
    rmSync(download, { recursive: true, force: true });
  }
}
