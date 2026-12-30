"use client";

import "./globals.css";

/** Replaces the whole page when the root layout itself fails, so it uses none of our components. */
export default function GlobalError({ retry }: { retry: () => void }) {
  return (
    <html lang="en">
      <body className="p-8">
        <title>This page didn&apos;t load</title>
        <h1 className="text-title">This page didn&apos;t load</h1>
        <p className="my-5">
          Something went wrong on our side. Try again, or come back later.
        </p>
        <button type="button" onClick={() => retry()} className="underline">
          Try again
        </button>
      </body>
    </html>
  );
}
