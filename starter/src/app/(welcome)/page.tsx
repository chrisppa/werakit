import type { Metadata } from "next";
import localFont from "next/font/local";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { siteConfig } from "@/lib/site";
import child from "./child.svg";
import colours from "./colours.svg";
import fonts from "./fonts.svg";
import { goLiveWarning } from "./go-live-warning";
import name from "./name.svg";
import page from "./page.svg";
import styles from "./welcome.module.css";

const lettering = localFont({
  src: "./chelsea-market.woff2",
  weight: "400",
  variable: "--welcome-lettering",
});

export const metadata: Metadata = {
  title: { absolute: `Start ${siteConfig.name}` },
  robots: { index: false },
};

const steps: {
  picture: StaticImageData;
  title: string;
  text: string;
  file: string;
}[] = [
  {
    picture: name,
    title: "Name it",
    text: "Set the name, description and pages.",
    file: "src/lib/site.ts",
  },
  {
    picture: colours,
    title: "Colour it",
    text: "Change the brand colours in one place.",
    file: "src/app/globals.css",
  },
  {
    picture: fonts,
    title: "Choose the letters",
    text: "Swap in the fonts for headings and text.",
    file: "src/lib/fonts.ts",
  },
  {
    picture: page,
    title: "Draw your home page",
    text: "Delete the (welcome) folder, then rename this file to page.tsx.",
    file: "src/app/(site)/home.tsx",
  },
];

export default function WelcomePage() {
  const warning = goLiveWarning(siteConfig.url);
  if (warning) console.warn(warning);

  return (
    <main className={`${lettering.variable} ${styles.paper}`}>
      <div className={styles.sheet}>
        <header className={styles.intro}>
          <div>
            <h1>{siteConfig.name} is ready to begin</h1>
            <p>Everything works. Follow the steps below to make it yours.</p>
            <ul className={styles.links}>
              <li>
                <Link href="/style-guide">See every part</Link>
              </li>
              <li>
                <Link href="/about">Open an example page</Link>
              </li>
            </ul>
          </div>
          <Image
            src={child}
            alt=""
            unoptimized
            loading="eager"
            className={styles.child}
          />
        </header>
        <h2>Start here</h2>
        <ol className={styles.steps}>
          {steps.map(({ picture, title, text, file }) => (
            <li key={file}>
              <Image src={picture} alt="" unoptimized />
              <div>
                <h3>{title}</h3>
                <p>{text}</p>
                <code>{file}</code>
              </div>
            </li>
          ))}
        </ol>
        <p className={styles.madeWith}>Made with WeraKit</p>
      </div>
    </main>
  );
}
