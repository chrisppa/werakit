import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { createInterface } from "node:readline/promises";
import { parseArgs } from "node:util";
import { createProject, nameProblem } from "./create.mjs";
import { updateProject } from "./update.mjs";
import { backends, types } from "./variants.mjs";

const help = `WeraKit

  wera new <name>   Start a new project in a folder with that name.
                    It asks for anything you leave out.

  --type            ${Object.keys(types).join(", ")}
  --backend         ${Object.keys(backends).join(", ")}
  --open-source     Add an MIT licence and contributor guides (--no-open-source to skip)
  --owner           Who holds the licence
  --email           Where people report problems
  --kofi            Your Ko-fi name, for the Sponsor button
  --no-checks       Do not run the checks

  wera update       Update the project you are in: libraries, skills and shared rules.
                    It works on a new branch and never changes pages or components.

  --dry-run         Only list what is new
  --base            The branch to start from (develop, dev or the main branch)
  --pr              Open a pull request when it passes`;

const firstCommit = "chore: start from werakit";

function fail(message) {
  console.error(message);
  process.exit(1);
}

const canAsk = process.stdin.isTTY && process.stdout.isTTY;

async function ask(question, fallback = "") {
  const terminal = createInterface(process.stdin, process.stdout);
  const hint = fallback && ` (${fallback})`;
  const answer = (await terminal.question(`${question}${hint}: `)).trim();
  terminal.close();
  return answer || fallback;
}

async function choose(question, choices) {
  const keys = Object.keys(choices);
  console.log(`\n${question}`);
  keys.forEach((key, index) => console.log(`  ${index + 1}. ${choices[key]}`));
  for (;;) {
    const key = keys[Number(await ask("Number", "1")) - 1];
    if (key) return key;
    console.log(`Type a number from 1 to ${keys.length}.`);
  }
}

function oneOf(choices, value, option) {
  if (value === undefined || Object.hasOwn(choices, value)) return value;
  fail(`--${option} must be one of: ${Object.keys(choices).join(", ")}`);
}

function gitSetting(key) {
  const { stdout } = spawnSync("git", ["config", key], { encoding: "utf8" });
  return stdout?.trim() ?? "";
}

async function openSourceDetails(options) {
  let wanted = options["open-source"];
  if (wanted === undefined && canAsk) {
    console.log("\nIs it open source? Choose no for a client's site.");
    wanted = /^y(es)?$/i.test(await ask("y or n", "n"));
  }
  if (!wanted) return false;

  const detail = async (key, question, fallback) =>
    options[key] ?? (canAsk ? await ask(question, fallback) : fallback);
  const owner = await detail(
    "owner",
    "Who holds the licence",
    gitSetting("user.name"),
  );
  const email = await detail(
    "email",
    "Public email for reports",
    gitSetting("user.email"),
  );
  const kofi = await detail("kofi", "Ko-fi name, or Enter for none", "");

  if (!owner || !/^[^\s@]+@[^\s@]+$/.test(email)) {
    fail(
      "An open source project needs a licence holder and an email address: --owner and --email",
    );
  }
  if (kofi && !/^\w+$/.test(kofi))
    fail("Give only the name from ko-fi.com/name");
  return { owner, email, kofi };
}

async function newProject(givenName, options) {
  const givenType = oneOf(types, options.type, "type");
  const givenBackend = oneOf(backends, options.backend, "backend");

  if (!givenName && !canAsk) fail("Give the project a name: wera new my-site");
  const name = givenName ?? (await ask("Name, like my-site"));
  const problem = nameProblem(name);
  if (problem) fail(problem);

  const folder = resolve(name);
  if (existsSync(folder)) fail(`${folder} already exists.`);

  const type = givenType ?? (canAsk ? await choose("Type", types) : "website");
  const backend =
    givenBackend ?? (canAsk ? await choose("Backend", backends) : "none");
  const openSource = await openSourceDetails(options);

  try {
    createProject({ name, folder, type, backend, openSource });
  } catch (error) {
    fail(error.message);
  }

  const run = (command, ...args) =>
    spawnSync(command, args, { cwd: folder, stdio: "inherit" }).status === 0;

  console.log(`Created ${folder}\n\nInstalling the libraries…`);
  const installed = run("npm", "ci", "--no-fund", "--loglevel=error");
  if (installed)
    run("npm", "run", "--silent", "format", "--", "--log-level=warn");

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

  if (options.checks) {
    console.log("\nRunning the checks…");
    if (!run("npm", "run", "check")) {
      fail(
        `\nThe project is ready, but a check failed. Run them again with: cd ${name} && npm run check`,
      );
    }
  }

  console.log(`\nReady. Next:\n  cd ${name}\n  npm run dev`);
  if (backend === "separate-api") {
    console.log("\nNo API yet? Run a stand-in beside it: node e2e/api.mts");
  }
}

let input;
try {
  input = parseArgs({
    allowPositionals: true,
    allowNegative: true,
    options: {
      type: { type: "string" },
      backend: { type: "string" },
      "open-source": { type: "boolean" },
      owner: { type: "string" },
      email: { type: "string" },
      kofi: { type: "string" },
      checks: { type: "boolean", default: true },
      "dry-run": { type: "boolean" },
      base: { type: "string" },
      pr: { type: "boolean" },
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
else if (command === "update" && !name) {
  try {
    await updateProject(process.cwd(), input.values);
  } catch (error) {
    fail(`\n${error.message}`);
  }
} else fail(help);
