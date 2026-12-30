/** What to say when a site is built for a real address with the welcome page still in it. */
export function goLiveWarning(siteUrl: string) {
  const { hostname } = new URL(siteUrl);
  if (
    process.env.NODE_ENV !== "production" ||
    ["localhost", "127.0.0.1"].includes(hostname)
  ) {
    return;
  }
  return `\nThe home page of ${hostname} is still the WeraKit welcome page. See "Make it yours" in README.md.\n`;
}
