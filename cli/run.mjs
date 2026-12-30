import { spawn } from "node:child_process";

const running = new Set();

// Each program leads its own group, so what it starts stops with it.
// Playwright only closes its test server on SIGINT.
function stop(child, signal = "SIGINT") {
  try {
    process.kill(-child.pid, signal);
  } catch (error) {
    if (error.code !== "ESRCH") throw error;
  }
}

/** Stops everything that is running and gives it a few seconds to finish. */
export async function stopAll() {
  const closed = [...running].map(
    (child) => new Promise((resolve) => child.once("close", resolve)),
  );
  running.forEach((child) => stop(child));
  const limit = new Promise((resolve) => setTimeout(resolve, 5000).unref());
  await Promise.race([Promise.all(closed), limit]);
  running.forEach((child) => stop(child, "SIGKILL"));
}

/** Runs a program and resolves to whether it worked and everything it printed. */
export function run(command, args, { cwd, env = {}, minutes = 5 } = {}) {
  return new Promise((resolve) => {
    let output = "";
    const child = spawn(command, args, {
      cwd,
      env: { ...process.env, ...env },
      stdio: ["ignore", "pipe", "pipe"],
      detached: true,
    });
    running.add(child);
    const timer = setTimeout(() => {
      output += `\nStopped after ${minutes} minutes.`;
      stop(child);
    }, minutes * 60_000);
    const finish = (ok) => {
      clearTimeout(timer);
      running.delete(child);
      resolve({ ok, output });
    };
    child.stdout.on("data", (data) => (output += data));
    child.stderr.on("data", (data) => (output += data));
    child.on("error", (error) => {
      output += error.message;
      finish(false);
    });
    child.on("close", (code) => finish(code === 0));
  });
}

/** Runs a program that has to work, and resolves to what it printed. */
export async function must(command, args, settings) {
  const { ok, output } = await run(command, args, settings);
  if (!ok) throw new Error(`${command} ${args.join(" ")}\n${output.trim()}`);
  return output.trim();
}

/** Like `must`, but tries again when the connection drops. */
export async function mustOnline(...call) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await must(...call);
    } catch (error) {
      if (attempt === 4) throw error;
      await new Promise((resolve) => setTimeout(resolve, attempt * 2000));
    }
  }
}
