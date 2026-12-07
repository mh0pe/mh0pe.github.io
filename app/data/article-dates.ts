import record from "./article-dates.json";

// Three different dates, each stating only what it can support:
//   published  the day the article first went live on this site
//   updated    the day of its latest substantive revision, when there is one
//   work       the span of the cited changes the article is about, taken from
//              the dated pull requests and commits listed in `basis`
export interface ArticleDates {
  readonly published: string;
  readonly updated?: string;
  readonly work: { readonly from: string; readonly to: string };
  readonly basis: readonly { readonly source: string; readonly date: string }[];
}

const articles: Readonly<Record<string, ArticleDates>> = record.articles;
const months = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
] as const;

export const siteLaunched = record.siteLaunched;

export function articleDates(slug: string): ArticleDates {
  const dates = articles[slug];
  if (!dates) throw new Error("Missing article dates: " + slug);
  return dates;
}

export function datedArticleSlugs() {
  return Object.keys(articles);
}

export function modifiedDate(dates: ArticleDates) {
  return dates.updated ?? dates.published;
}

// Catalog order is oldest addition first; reverse it to break same-day ties.
export function newestByPublished<T extends { readonly slug: string }>(catalog: readonly T[]): T[] {
  return [...catalog].reverse().sort((left, right) => (
    articleDates(right.slug).published.localeCompare(articleDates(left.slug).published)
  ));
}

function parts(day: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day);
  if (!match) throw new Error("Expected a YYYY-MM-DD date: " + day);
  return { year: Number(match[1]), month: Number(match[2]), date: Number(match[3]) };
}

// "October 8, 2026". Calendar days are written out directly so a build in any
// time zone renders the same text.
export function formatDay(day: string) {
  const { year, month, date } = parts(day);
  return `${months[month - 1]} ${date}, ${year}`;
}

// "August 2026", "March to August 2026", or "November 2025 to January 2026".
export function formatWorkRange(work: ArticleDates["work"]) {
  const from = parts(work.from);
  const to = parts(work.to);
  if (from.year === to.year && from.month === to.month) return `${months[to.month - 1]} ${to.year}`;
  if (from.year === to.year) return `${months[from.month - 1]} to ${months[to.month - 1]} ${to.year}`;
  return `${months[from.month - 1]} ${from.year} to ${months[to.month - 1]} ${to.year}`;
}

// schema.org reads datePublished and dateModified as DateTime values, and
// Search Console flags a bare calendar day there as missing a timezone. The
// records hold calendar days only, so each is stamped at noon UTC, an instant
// that falls on the same calendar day from UTC-11 to UTC+11.
export function schemaDateTime(day: string) {
  parts(day);
  return `${day}T12:00:00Z`;
}

// ISO 8601 month or month interval for schema.org temporalCoverage.
export function workCoverage(work: ArticleDates["work"]) {
  const from = work.from.slice(0, 7);
  const to = work.to.slice(0, 7);
  return from === to ? to : `${from}/${to}`;
}
