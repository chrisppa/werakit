export const waitDays = 7;

// Released together under one version, and broken when mixed.
const families = [
  ["next", "eslint-config-next"],
  ["react", "react-dom"],
  ["tailwindcss", "@tailwindcss/turbopack", "@tailwindcss/postcss"],
];

const numbers = (version) => version.split(".").map(Number);

export function compareVersions(a, b) {
  const [left, right] = [numbers(a), numbers(b)];
  const index = left.findIndex((part, i) => part !== right[i]);
  return index < 0 ? 0 : left[index] - right[index];
}

/** Two versions on the same line should work the same. Below 1.0.0, each 0.x is its own line. */
const line = (version) => {
  const [major, minor] = numbers(version);
  return major ? `${major}` : `0.${minor}`;
};

/**
 * Reads a library from package.json, such as "1.2.3", "^4" or "npm:real-name@1.2.3".
 * Other kinds, such as a folder or a Git address, give nothing.
 */
export function readSpec(name, spec, installed) {
  const [, start, alias, range] =
    spec.match(/^((?:npm:(.+)@)?)([\^~]?)\d+(?:\.\d+){0,2}$/) ?? [];
  if (start === undefined || !/^\d+\.\d+\.\d+$/.test(installed)) return;
  return {
    name,
    packageName: alias ?? name,
    prefix: start + range,
    version: installed,
  };
}

const nameFromPath = (path) => path.split("node_modules/").at(-1);

/** Names the libraries that one package-lock.json has in an older version than another. */
export const wentBack = (before, after) =>
  Object.entries(after.packages)
    .filter(([path, { version }]) => {
      const old = path && before.packages[path]?.version;
      return old && version && compareVersions(version, old) < 0;
    })
    .map(([path]) => nameFromPath(path));

/** Groups a project's libraries into what has to move together. */
export function libraryGroups({ dependencies, devDependencies }, { packages }) {
  const libraries = Object.entries({ ...dependencies, ...devDependencies })
    .map(([name, spec]) =>
      readSpec(name, spec, packages[`node_modules/${name}`]?.version),
    )
    .filter(Boolean);
  const familyOf = (name) => families.find((names) => names.includes(name));
  return Object.values(
    Object.groupBy(libraries, ({ name }) => (familyOf(name) ?? [name])[0]),
  );
}

/** Stable versions old enough to trust, newest first. */
export function trustedVersions({ versions, time, "dist-tags": tags }, now) {
  const newestAllowed = now - waitDays * 24 * 60 * 60 * 1000;
  return [versions]
    .flat()
    .filter(
      (version) =>
        /^\d+\.\d+\.\d+$/.test(version) &&
        Date.parse(time[version]) <= newestAllowed &&
        compareVersions(version, tags.latest) <= 0,
    )
    .sort((a, b) => compareVersions(b, a));
}

/** Picks a group's safe update and its big jump, from versions every member has. */
export function chooseVersions(group, trusted) {
  const [first, ...others] = trusted;
  const shared = first.filter((version) =>
    others.every((list) => list.includes(version)),
  );
  const isNewer = (version) =>
    group.some((library) => compareVersions(version, library.version) > 0);
  const newer = shared.filter(isNewer);
  const current = line(group[0].version);
  return {
    update: newer.find((version) => line(version) === current),
    // These follow the Node version the project runs on, not the newest one.
    bigJump:
      group[0].name === "@types/node"
        ? undefined
        : newer.find((version) => line(version) !== current),
  };
}

/**
 * Finds the updates that work together. `works` tries a list of them.
 * When a list fails it is halved until the ones to blame are alone.
 */
export async function keepWorking(updates, works, accepted = []) {
  if (!updates.length) return accepted;
  if (await works([...accepted, ...updates])) return [...accepted, ...updates];
  if (updates.length === 1) return accepted;
  const middle = Math.ceil(updates.length / 2);
  const kept = await keepWorking(updates.slice(0, middle), works, accepted);
  return keepWorking(updates.slice(middle), works, kept);
}
