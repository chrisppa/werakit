import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
import { createInterface } from "node:readline/promises";
import { parseArgs } from "node:util";
import { createProject, nameProblem } from "./create.mjs";

const help = `WeraKit

  wera new <name>               Start a new website in a folder with that name
  wera new <name> --no-checks   The same, without running the checks`;

const firstCommit = "chore: start from werakit";

function fail(message) {
  console.error(message);
  process.exit(1);
}

async function askName() {
  if (!process.stdin.isTTY) fail("Give the project a name: wera new my-site");
  const terminal = createInterface(process.stdin, process.stdout);
  const name = (await terminal.question("Name (like my-site): ")).trim();
  terminal.close();
  return name;
}

async function newProject(givenName, { checks }) {
  const name = givenName ?? (await askName());
  const problem = nameProblem(name);
  if (problem) fail(problem);

  const folder = resolve(name);
  try {
    createProject({ name, folder });
  } catch (error) {
    fail(error.message);
  }

  const run = (command, ...args) =>
    spawnSync(command, args, { cwd: folder, stdio: "inherit" }).status === 0;

  console.log(`Created ${folder}\n\nInstalling the libraries…`);
  const installed = run("npm", "ci", "--no-fund", "--loglevel=error");

  const knowsAuthor = ["user.name", "user.email"].every(
    (key) =>
      spawnSync("git", ["config", key], { cwd: folder, stdio: "ignore" })
        .status === 0,
  );
  const prepared =
    run("git", "init", "--quiet", "--initial-branch=main") &&
    run("git", "add", "--all");
  const saved =
    prepared &&
    knowsAuthor &&
    run("git", "commit", "--quiet", "-m", firstCommit);

  if (!installed) {
    fail(
      `\nThe libraries didn't install. Try again with: cd ${name} && npm ci`,
    );
  }
  if (prepared && !knowsAuthor) {
    console.log(`
The first commit is waiting, because Git doesn't know your name and email yet. Run these once:
  git config --global user.name "Your Name"
  git config --global user.email "you@example.com"
Then, inside ${name}:
  git commit -m "${firstCommit}"`);
  } else if (!saved) {
    console.error(
      "\nGit didn't save the first commit. The message above says why.",
    );
  }

  if (checks) {
    console.log("\nRunning the checks…");
    if (!run("npm", "run", "check")) {
      fail(
        `\nThe project is ready, but a check failed. Run them again with: cd ${name} && npm run check`,
      );
    }
  }

  console.log(`\nReady. Next:\n  cd ${name}\n  npm run dev`);
}

let input;
try {
  input = parseArgs({
    allowPositionals: true,
    allowNegative: true,
    options: {
      checks: { type: "boolean", default: true },
      help: { type: "boolean", short: "h" },
    },
  });
} catch (error) {
  fail(`${error.message}\n\n${help}`);
}

const [command, name, ...extra] = input.positionals;

if (input.values.help || !command) console.log(help);
else if (command === "new" && !extra.length)
  await newProject(name, input.values);
else fail(help);
