import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { articleDates, modifiedDate } from "../app/data/article-dates.ts";
import { articlePath, blogArticles, blogTopics } from "../app/data/blog.ts";
import { socialOrigin, socialPage } from "../app/data/social.ts";

export const feedPath = "/feed.xml";
// WebSub: readers that subscribe through this hub hear about new essays when
// the Pages workflow pings it after a deployment, instead of on their next poll.
export const websubHub = "https://pubsubhubbub.appspot.com/";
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

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

// Feed readers show the whole essay: its prose, step lists and sources, from
// the same catalog the page renders. The illustrations stay on the page.
export function feedContent(article) {
  const url = socialOrigin + articlePath(article);
  const paragraphs = (texts) => texts.map((text) => `<p>${escapeHtml(text)}</p>`);
  const sources = article.sources.map((source) => (
    `<li><a href="${escapeHtml(source.href)}">${escapeHtml(source.label)}</a>` +
    `${source.note ? ` — ${escapeHtml(source.note)}` : ""}</li>`
  ));
  return [
    `<p><em>${escapeHtml(article.overview)}</em></p>`,
    ...paragraphs(article.intro),
    ...article.sections.flatMap((section) => [
      `<h2>${escapeHtml(section.title)}</h2>`,
      ...paragraphs(section.paragraphs),
      ...(section.detail
        ? [
            `<p><strong>${escapeHtml(section.detail.title)}</strong></p>`,
            `<ol>${section.detail.steps.map((step) => `<li>${escapeHtml(step)}</li>`).join("")}</ol>`,
            `<p>${escapeHtml(section.detail.caption)}</p>`,
          ]
        : []),
    ]),
    "<h2>What I take from it</h2>",
    `<p>${escapeHtml(article.takeaway)}</p>`,
    ...(sources.length ? ["<h2>Code and further reading</h2>", `<ul>${sources.join("")}</ul>`] : []),
    `<p><a href="${escapeHtml(url)}">Read the illustrated essay on mh0pe.github.io</a></p>`,
  ].join("\n");
}

function cdata(value) {
  return `<![CDATA[${value.replaceAll("]]>", "]]]]><![CDATA[>")}]]>`;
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
      `      <content:encoded>${cdata(feedContent(article))}</content:encoded>`,
      `      <pubDate>${feedDate(articleDates(article.slug).published)}</pubDate>`,
      `      <dc:creator>${escapeXml(author)}</dc:creator>`,
      ...categories,
      `      <media:content url="${socialOrigin}/social/${socialPage(articlePath(article)).image}.jpg" medium="image" type="image/jpeg" width="1200" height="630"/>`,
      "    </item>",
    ].join("\n");
  });
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:media="http://search.yahoo.com/mrss/">',
    "  <channel>",
    `    <title>${escapeXml(feedTitle)}</title>`,
    `    <link>${socialOrigin}/blog/</link>`,
    `    <description>${escapeXml(description)}</description>`,
    "    <language>en-US</language>",
    ...(latest ? [`    <lastBuildDate>${feedDate(latest)}</lastBuildDate>`] : []),
    `    <atom:link href="${socialOrigin}${feedPath}" rel="self" type="application/rss+xml"/>`,
    `    <atom:link href="${websubHub}" rel="hub"/>`,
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
