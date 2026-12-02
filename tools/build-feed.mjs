import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { articleDates, modifiedDate } from "../app/data/article-dates.ts";
import { articlePath, blogArticles, blogTopics } from "../app/data/blog.ts";
import { socialOrigin, socialPage } from "../app/data/social.ts";

export const feedPath = "/feed.xml";
export const feedTitle = "Notes from the work | Madison Hope Steiner";
const author = "Madison Hope Steiner";
const titleSuffix = ` | ${author}`;

function escapeXml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

// The feed uses each article's document title, the same descriptive title a
// reader sees in a browser tab or a search result, rather than its essay line.
export function feedItemTitle(article) {
  const title = socialPage(articlePath(article)).title;
  return title.endsWith(titleSuffix) ? title.slice(0, -titleSuffix.length) : title;
}

// RSS dates use RFC 822. Articles record calendar days, so each is midnight UTC.
export function feedDate(day) {
  const date = new Date(`${day}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) throw new Error(`Expected a YYYY-MM-DD date: ${day}`);
  return date.toUTCString();
}

// Newest posting date first. Articles posted on the same day keep the reverse
// of their catalog order, which lists the oldest addition first.
export function feedOrder(articles = blogArticles) {
  return [...articles].reverse().sort((left, right) => (
    articleDates(right.slug).published.localeCompare(articleDates(left.slug).published)
  ));
}

export function renderFeed(articles = blogArticles) {
  const topicLabels = new Map(blogTopics.map((topic) => [topic.id, topic.label]));
  // Sentence case inside the description, keeping acronyms such as "AI".
  const subjects = blogTopics.map(({ label }) => (/^[A-Z][a-z]/.test(label) ? label[0].toLowerCase() + label.slice(1) : label));
  const description =
    `Essays by ${author} on ${subjects.slice(0, -1).join(", ")} and ${subjects.at(-1)}.`;
  const latest = articles.map((article) => modifiedDate(articleDates(article.slug))).sort().at(-1);
  const items = feedOrder(articles).map((article) => {
    const url = socialOrigin + articlePath(article);
    const categories = [topicLabels.get(article.topic), ...article.tags]
      .filter(Boolean)
      .map((category) => `      <category>${escapeXml(category)}</category>`);
    return [
      "    <item>",
      `      <title>${escapeXml(feedItemTitle(article))}</title>`,
      `      <link>${escapeXml(url)}</link>`,
      `      <guid isPermaLink="true">${escapeXml(url)}</guid>`,
      `      <description>${escapeXml(article.deck)}</description>`,
      `      <pubDate>${feedDate(articleDates(article.slug).published)}</pubDate>`,
      `      <dc:creator>${escapeXml(author)}</dc:creator>`,
      ...categories,
      "    </item>",
    ].join("\n");
  });
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">',
    "  <channel>",
    `    <title>${escapeXml(feedTitle)}</title>`,
    `    <link>${socialOrigin}/blog/</link>`,
    `    <description>${escapeXml(description)}</description>`,
    "    <language>en-US</language>",
    ...(latest ? [`    <lastBuildDate>${feedDate(latest)}</lastBuildDate>`] : []),
    `    <atom:link href="${socialOrigin}${feedPath}" rel="self" type="application/rss+xml"/>`,
    ...items,
    "  </channel>",
    "</rss>",
    "",
  ].join("\n");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const target = resolve(fileURLToPath(new URL("../public/feed.xml", import.meta.url)));
  await writeFile(target, renderFeed(), "utf8");
  console.log(`Feed: ${blogArticles.length} articles → public/feed.xml`);
}
