import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import { articleDates, modifiedDate } from "../app/data/article-dates.ts";
import { articlePath, blogArticles } from "../app/data/blog.ts";
import { socialOrigin } from "../app/data/social.ts";

// The only pages with a recorded modification date are the articles and the
// writing index that lists them. Every other URL stays undated rather than
// carrying a build date that would change on each deployment.
export function sitemapDates(articles = blogArticles) {
  const dates = new Map(articles.map((article) => [
    socialOrigin + articlePath(article),
    modifiedDate(articleDates(article.slug)),
  ]));
  const latest = [...dates.values()].sort().at(-1);
  if (latest) dates.set(`${socialOrigin}/blog/`, latest);
  return dates;
}

// Rewrites every <url> entry on one line, adding <lastmod> where a date is
// recorded and removing it everywhere else. Stamping twice changes nothing.
export function stampSitemap(xml, dates = sitemapDates()) {
  const seen = new Set();
  const stamped = xml.replace(/<url>\s*<loc>([^<]+)<\/loc>(?:\s*<lastmod>[^<]*<\/lastmod>)?\s*<\/url>/g, (_, loc) => {
    const url = loc.trim();
    seen.add(url);
    const lastmod = dates.get(url);
    return lastmod ? `<url><loc>${url}</loc><lastmod>${lastmod}</lastmod></url>` : `<url><loc>${url}</loc></url>`;
  });
  for (const url of dates.keys()) {
    if (!seen.has(url)) throw new Error(`Dated URL is missing from the sitemap: ${url}`);
  }
  return stamped;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const target = fileURLToPath(new URL("../public/sitemap.xml", import.meta.url));
  const current = await readFile(target, "utf8");
  const stamped = stampSitemap(current);
  if (stamped === current) {
    console.log("Sitemap: lastmod dates already current.");
  } else {
    await writeFile(target, stamped, "utf8");
    console.log("Sitemap: lastmod dates updated in public/sitemap.xml");
  }
}
