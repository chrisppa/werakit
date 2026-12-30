import localFont from "next/font/local";

export const fontHeading = localFont({
  src: "../app/fonts/public-sans.woff2",
  weight: "100 900",
  variable: "--font-heading-face",
});

export const fontBody = localFont({
  src: "../app/fonts/public-sans.woff2",
  weight: "100 900",
  variable: "--font-body-face",
});
