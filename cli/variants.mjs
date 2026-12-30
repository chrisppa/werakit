export const types = {
  website: "Website: public pages with a header and footer",
  dashboard: "Dashboard: a sidebar, tables and forms for people doing work",
};

export const backends = {
  none: "None yet",
  "next-api": "Next.js API: the backend lives in this project",
  "separate-api": "Separate API: Spring Boot, Quarkus or any other",
};

/** Changes to the starter's own files, by layer. Whole files are in `variants/`. */
export const changes = {
  dashboard: {
    remove: [
      "src/app/(site)",
      "src/app/(welcome)",
      "tests/go-live-warning.test.ts",
      "src/app/sitemap.ts",
      "src/components/layout/site-footer.tsx",
      "src/services/contact.ts",
      "tests/contact-form.test.tsx",
      "e2e/site.spec.ts",
    ],
    replace: [
      ["README.md", "description, email and pages", "description and pages"],
      [
        "README.md",
        "6. **Home page:** delete the `src/app/(welcome)` folder and `tests/go-live-warning.test.ts`, then rename `src/app/(site)/home.tsx` to `page.tsx`.\n7.",
        "6.",
      ],
      [
        "AGENTS.md",
        "- **Welcome page:** `src/app/(welcome)` is only a greeting with its own look. Do not copy its style. Remove it as the README says when the real home page starts, then delete this line.\n",
        "",
      ],
      [
        "README.md",
        "**Contact form:** connect it in `src/services/contact.ts`. Until then it tells visitors that the message was not sent.",
        "**Data:** the tasks are only an example. Replace them with your own in `src/services` and `src/app/(app)`.",
      ],
      [
        "README.md",
        "## Going live\n",
        "## Going live\n\nThere is no sign-in yet, so anyone with the address can see and change everything. Add it first.\n",
      ],
    ],
  },
  "separate-api": {
    replace: [
      [
        ".env.example",
        '\n# "true" shows',
        '\n# The separate API\'s address, without a trailing slash. Only the server sees it.\nAPI_URL=http://localhost:8080\n\n# "true" shows',
      ],
      [
        "src/lib/env.server.ts",
        "object({ SHOW_STYLE_GUIDE",
        "object({ API_URL: z.url(), SHOW_STYLE_GUIDE",
      ],
      [
        "src/lib/env.server.ts",
        "safeParse({ SHOW_STYLE_GUIDE",
        "safeParse({ API_URL: process.env.API_URL, SHOW_STYLE_GUIDE",
      ],
      [
        "vitest.config.mts",
        'env: { NEXT_PUBLIC_SITE_URL: "https://example.com" }',
        'env: { NEXT_PUBLIC_SITE_URL: "https://example.com", API_URL: "https://api.example.com" }',
      ],
      [
        "playwright.config.ts",
        "const baseURL = `http://localhost:${port}`;",
        "const baseURL = `http://localhost:${port}`;\nconst apiURL = `http://localhost:${port + 1}`;",
      ],
      [
        "playwright.config.ts",
        "webServer: {",
        'webServer: [{ command: "node e2e/api.mts", url: apiURL, env: { PORT: String(port + 1) }, reuseExistingServer: false }, {',
      ],
      [
        "playwright.config.ts",
        'SHOW_STYLE_GUIDE: "true" },',
        'SHOW_STYLE_GUIDE: "true", API_URL: apiURL },',
      ],
      [
        "playwright.config.ts",
        "timeout: 240_000,\n  },",
        "timeout: 240_000,\n  }],",
      ],
      [
        "README.md",
        "to the real address before building.",
        "and `API_URL` to the real addresses before building.",
      ],
    ],
  },
  "website+separate-api": {
    replace: [
      [
        "README.md",
        "connect it in `src/services/contact.ts`. Until then it tells visitors that the message was not sent.",
        "it sends messages to your API. Match the path in `src/services/contact.ts`.",
      ],
    ],
  },
};
