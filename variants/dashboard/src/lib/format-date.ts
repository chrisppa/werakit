import { siteConfig } from "@/lib/site";

const dayFormat = new Intl.DateTimeFormat(siteConfig.locale, {
  dateStyle: "medium",
  // A plain date has no time zone, so another one could show the day before.
  timeZone: "UTC",
});

/** Formats a plain date like 2027-02-01. */
export function formatDate(date: string) {
  return dayFormat.format(new Date(`${date}T00:00:00Z`));
}
