import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { tsImport } from "tsx/esm/api";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");
const origin = "https://mh0pe.github.io";
const record = JSON.parse(await read("app/data/article-dates.json"));
const { blogArticles, articlePath } = await tsImport(new URL("app/data/blog.ts", root).href, import.meta.url);
const { articleDates, datedArticleSlugs, formatDay, formatWorkRange, modifiedDate, schemaDateTime, siteLaunched, workCoverage } =
  await tsImport(new URL("app/data/article-dates.ts", root).href, import.meta.url);
const { sitemapDates, stampSitemap } = await tsImport(new URL("tools/stamp-sitemap.mjs", root).href, import.meta.url);

const day = /^\d{4}-\d{2}-\d{2}$/;
const isRealDay = (value) => day.test(value) && new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value;
// The latest calendar day anywhere on Earth, so a build in any zone accepts today.
const today = new Date(Date.now() + 14 * 60 * 60 * 1000).toISOString().slice(0, 10);

test("every article has one dated record and every record has an article", () => {
  assert.equal(record.schemaVersion, 1);
  assert.deepEqual(datedArticleSlugs().sort(), blogArticles.map((article) => article.slug).sort());
  assert.throws(() => articleDates("not-an-article"), /Missing article dates/);
});

test("posting and update dates are real days that could have happened", () => {
  assert.ok(isRealDay(siteLaunched));
  for (const article of blogArticles) {
    const dates = articleDates(article.slug);
    assert.ok(isRealDay(dates.published), article.slug);
    assert.ok(dates.published >= siteLaunched, `${article.slug} cannot be posted before the site launched`);
    assert.ok(dates.published <= today, `${article.slug} cannot be posted in the future`);
    if (dates.updated !== undefined) {
      assert.ok(isRealDay(dates.updated), article.slug);
      assert.ok(dates.updated > dates.published, `${article.slug} update must follow its posting date`);
      assert.ok(dates.updated <= today, `${article.slug} cannot be updated in the future`);
    }
    assert.equal(modifiedDate(dates), dates.updated ?? dates.published);
  }
});

test("each work span is exactly the range of the article's own dated sources", () => {
  for (const article of blogArticles) {
    const dates = articleDates(article.slug);
    assert.ok(dates.basis.length > 0, article.slug);
    const sourceIds = new Set(article.sources.map((source) => source.id));
    for (const entry of dates.basis) {
      assert.ok(sourceIds.has(entry.source), `${article.slug}: ${entry.source} is not a cited source`);
      assert.ok(isRealDay(entry.date), `${article.slug}: ${entry.source}`);
    }
    assert.equal(new Set(dates.basis.map((entry) => entry.source)).size, dates.basis.length, article.slug);
    const days = dates.basis.map((entry) => entry.date).sort();
    assert.deepEqual(dates.work, { from: days[0], to: days.at(-1) }, article.slug);
    assert.ok(dates.work.to <= dates.published, `${article.slug} describes work that predates its posting`);
  }
});

test("dates are written as calendar text without time-zone arithmetic", () => {
  assert.equal(formatDay("2026-10-08"), "October 8, 2026");
  assert.equal(formatWorkRange({ from: "2026-08-25", to: "2026-08-26" }), "August 2026");
  assert.equal(formatWorkRange({ from: "2026-03-06", to: "2026-08-28" }), "March to August 2026");
  assert.equal(formatWorkRange({ from: "2025-11-30", to: "2026-01-02" }), "November 2025 to January 2026");
  assert.equal(workCoverage({ from: "2026-08-25", to: "2026-08-26" }), "2026-08");
  assert.equal(workCoverage({ from: "2026-03-06", to: "2026-08-28" }), "2026-03/2026-08");
  assert.throws(() => formatDay("October 8"), /YYYY-MM-DD/);
});

for (const article of blogArticles) {
  test(`${article.slug} shows its work span and posting date and repeats them in its schema`, async () => {
    const dates = articleDates(article.slug);
    const html = await read(`pages-dist${articlePath(article)}index.html`);
    const line = html.match(/<p class="article-dates">([\s\S]*?)<\/p>/)?.[1];
    assert.ok(line, "the dates line is rendered");
    const text = line.replace(/<!--.*?-->/g, "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
    const expected = [`Covers work from ${formatWorkRange(dates.work)}`, `Posted ${formatDay(dates.published)}`];
    if (dates.updated) expected.push(`Updated ${formatDay(dates.updated)}`);
    assert.equal(text, expected.join(" · "));
    assert.ok(line.includes(`<time dateTime="${dates.published}">`) || line.includes(`<time datetime="${dates.published}">`));

    const schema = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
      .flatMap(([, json]) => JSON.parse(json)["@graph"] ?? [])
      .find((entry) => entry["@type"] === "BlogPosting");
    assert.equal(schema.datePublished, schemaDateTime(dates.published));
    assert.equal(schema.dateModified, schemaDateTime(modifiedDate(dates)));
    assert.equal(schema.temporalCoverage, workCoverage(dates.work));
  });
}

test("the committed sitemap carries each article's modification date and no invented ones", async () => {
  const sitemap = await read("public/sitemap.xml");
  assert.equal(stampSitemap(sitemap), sitemap, "run `npm run dates:stamp` and commit public/sitemap.xml");
  assert.equal(await read("pages-dist/sitemap.xml"), sitemap);
  const dates = sitemapDates();
  assert.equal(dates.size, blogArticles.length + 1);
  for (const article of blogArticles) {
    const url = origin + articlePath(article);
    assert.ok(sitemap.includes(`<loc>${url}</loc><lastmod>${modifiedDate(articleDates(article.slug))}</lastmod>`), url);
  }
  const latest = blogArticles.map((article) => modifiedDate(articleDates(article.slug))).sort().at(-1);
  assert.ok(sitemap.includes(`<loc>${origin}/blog/</loc><lastmod>${latest}</lastmod>`));
  assert.equal((sitemap.match(/<lastmod>/g) ?? []).length, dates.size, "only pages with a recorded date carry lastmod");
  assert.throws(() => stampSitemap("<urlset></urlset>"), /missing from the sitemap/);
});

test("schemaDateTime stamps a calendar day at noon UTC and refuses anything else", () => {
  assert.equal(schemaDateTime("2026-10-08"), "2026-10-08T12:00:00Z");
  assert.throws(() => schemaDateTime("2026-10"), /YYYY-MM-DD/);
  assert.throws(() => schemaDateTime("October 8, 2026"), /YYYY-MM-DD/);
});

test("every structured-data datePublished and dateModified carries a time and a timezone", async () => {
  const { readdir } = await import("node:fs/promises");
  const pages = (await readdir(new URL("pages-dist/", root), { recursive: true }))
    .filter((file) => file.endsWith("index.html"));
  assert.ok(pages.length > 20, "the exported site is present");
  const dateTime = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})$/;
  let checked = 0;
  const walk = (value, page) => {
    if (Array.isArray(value)) return value.forEach((item) => walk(item, page));
    if (!value || typeof value !== "object") return;
    for (const [key, item] of Object.entries(value)) {
      if (key === "datePublished" || key === "dateModified") {
        checked += 1;
        assert.match(String(item), dateTime, `${page}: ${key} ${item}`);
      } else walk(item, page);
    }
  };
  for (const page of pages) {
    const html = await read(`pages-dist/${page}`);
    for (const [, json] of html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
      walk(JSON.parse(json), page);
    }
  }
  assert.ok(checked > 0, "some pages carry dated structured data");
});
