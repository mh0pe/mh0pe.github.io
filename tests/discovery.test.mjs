import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { tsImport } from "tsx/esm/api";
import { discoverExportCatalog } from "../tools/export-catalog.mjs";
import {
  indexNowHost,
  indexNowKey,
  indexNowKeyFile,
  indexNowPayload,
  previousState,
  sitemapEntries,
  sitemapUrls,
  urlsToSubmit,
} from "../tools/notify-indexnow.mjs";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");
const origin = "https://mh0pe.github.io";
const { blogArticles, articlePath } = await tsImport(new URL("app/data/blog.ts", root).href, import.meta.url);
const { articleLinkedInThreads, linkedinWriting } = await tsImport(new URL("app/data/linkedin-writing.ts", root).href, import.meta.url);
const { feedDate, feedItemTitle, feedOrder, renderFeed } = await tsImport(new URL("tools/build-feed.mjs", root).href, import.meta.url);
const articleDates = JSON.parse(await read("app/data/article-dates.json")).articles;
const syndication = [
  "https://dev.to/mh0pe",
  "https://hashnode.com/@mh0pe",
  "https://hackernoon.com/u/mh0pe",
  "https://daily.dev/mh0pe",
];
const profiles = [
  "https://github.com/mh0pe",
  "https://github.com/awsmadi",
  "https://www.linkedin.com/in/madisonhsteiner",
  "https://www.credly.com/users/madisonhsteiner",
  "https://www.codementor.io/@madisonsteiner",
  ...syndication,
];

const unescapeXml = (value) => value
  .replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&quot;", '"').replaceAll("&apos;", "'").replaceAll("&amp;", "&");
const element = (xml, name) => unescapeXml(xml.match(new RegExp(`<${name}(?: [^>]*)?>([^<]*)</${name}>`))?.[1] ?? "");

test("the exported feed lists every article once, newest posting first, under its document title", async () => {
  const feed = await read("pages-dist/feed.xml");
  assert.equal(feed, renderFeed(), "the published feed must be the one the current catalog renders");
  assert.ok(feed.startsWith('<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"'));
  assert.ok(feed.includes(`<atom:link href="${origin}/feed.xml" rel="self" type="application/rss+xml"/>`));
  assert.equal(element(feed, "link"), `${origin}/blog/`);

  const items = [...feed.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, item]) => item);
  assert.equal(items.length, blogArticles.length);
  const expected = feedOrder();
  assert.deepEqual(expected.map((article) => article.slug).sort(), blogArticles.map((article) => article.slug).sort());
  const days = expected.map((article) => articleDates[article.slug].published);
  assert.deepEqual(days, [...days].sort().reverse(), "newest posting date first");
  for (const [index, article] of expected.entries()) {
    const url = origin + articlePath(article);
    assert.equal(element(items[index], "link"), url);
    assert.equal(element(items[index], "guid"), url);
    assert.equal(element(items[index], "title"), feedItemTitle(article));
    assert.equal(element(items[index], "description"), article.deck);
    assert.equal(element(items[index], "pubDate"), feedDate(articleDates[article.slug].published));
    const page = await read(`pages-dist${articlePath(article)}index.html`);
    assert.ok(page.includes(`<title>${feedItemTitle(article)} | Madison Hope Steiner</title>`), article.slug);
  }
  // The channel date is the latest recorded article date, never the build time.
  const latest = Object.values(articleDates).map((dates) => dates.updated ?? dates.published).sort().at(-1);
  assert.equal(element(feed, "lastBuildDate"), feedDate(latest));
  assert.equal(feedDate("2026-10-08"), "Thu, 08 Oct 2026 00:00:00 GMT");
  assert.doesNotMatch(feed, /&(?!amp;|lt;|gt;|quot;|apos;|#[0-9]+;|#x[0-9a-f]+;)/i, "every ampersand is escaped");
  const journal = await read("pages-dist/blog/index.html");
  const recent = journal.match(/<section[^>]*aria-labelledby="journal-recent-title"[\s\S]*?<\/section>/)?.[0];
  assert.ok(recent, "Writing has a recent essays section");
  assert.deepEqual([...recent.matchAll(/href="(\/blog\/[^"]+)"/g)].map(([, href]) => href),
    expected.filter((article) => article.slug !== "zero-findings").slice(0, 3).map(articlePath));
});

test("feed items carry each whole essay and its social card, and every footer links the feed", async () => {
  const feed = await read("pages-dist/feed.xml");
  assert.match(feed, /xmlns:content="http:\/\/purl\.org\/rss\/1\.0\/modules\/content\/"/);
  assert.match(feed, /xmlns:media="http:\/\/search\.yahoo\.com\/mrss\/"/);
  const items = [...feed.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, item]) => item);
  const escape = (text) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
  for (const article of blogArticles) {
    const url = origin + articlePath(article);
    const item = items.find((candidate) => candidate.includes(`<link>${url}</link>`));
    assert.ok(item, article.slug);
    const content = item.match(/<content:encoded><!\[CDATA\[([\s\S]*?)\]\]><\/content:encoded>/)?.[1];
    assert.ok(content, article.slug);
    for (const text of [article.overview, article.intro[0], article.takeaway, ...article.implementationNotes, ...article.sections.map((section) => section.title)]) {
      assert.ok(content.includes(escape(text)), `${article.slug}: ${text.slice(0, 40)}`);
    }
    for (const thread of articleLinkedInThreads[article.slug] ?? []) {
      for (const part of thread.parts) {
        if (typeof part === "string") continue;
        const writing = linkedinWriting[part.ref];
        assert.ok(content.includes(`<a href="${escape(writing.href)}">${escape(part.text ?? writing.title)}</a>`), article.slug);
      }
    }
    if (article.linkedinPost) assert.ok(content.includes(`href="${escape(article.linkedinPost.href)}"`), article.slug);
    if (article.relatedCase) assert.ok(content.includes(`href="${escape(new URL(article.relatedCase.href, origin).href)}"`), article.slug);
    assert.ok(content.includes(`<a href="${url}">`), article.slug);
    const image = item.match(/<media:content url="([^"]+)" medium="image" type="image\/jpeg" width="1200" height="630"\/>/)?.[1];
    assert.ok(image?.startsWith(`${origin}/social/`), article.slug);
    await readFile(new URL(`pages-dist/${image.slice(origin.length + 1)}`, root));
  }
  assert.match(await read("pages-dist/robots.txt"), /^Sitemap: https:\/\/mh0pe\.github\.io\/feed\.xml$/m);
  assert.ok(feed.includes('<atom:link href="https://pubsubhubbub.appspot.com/" rel="hub"/>'), "the feed names its WebSub hub");
  const workflow = await read(".github/workflows/pages.yml");
  assert.match(workflow, /--data hub\.mode=publish[\s\S]*hub\.url=https:\/\/mh0pe\.github\.io\/feed\.xml[\s\S]*https:\/\/pubsubhubbub\.appspot\.com\//);

  const catalog = await discoverExportCatalog(new URL("pages-dist/", root).pathname);
  let footers = 0;
  for (const { output } of catalog) {
    const footer = (await read(`pages-dist/${output}`)).match(/<footer class="site-footer[\s\S]*?<\/footer>/)?.[0];
    if (!footer) continue;
    footers += 1;
    assert.match(footer, /<a href="\/feed\.xml" type="application\/rss\+xml"><span class="site-footer__profile"><svg[^>]*data-icon="rss"[\s\S]*?<\/svg>RSS feed<\/span>/, output);
    for (const href of syndication) assert.ok(footer.includes(`href="${href}"`), `${output} links ${href}`);
  }
  assert.ok(footers >= 20, `${footers} pages carry the site footer`);
});

test("every exported page advertises the feed and the four owned profiles", async () => {
  const catalog = await discoverExportCatalog(new URL("pages-dist/", root).pathname);
  assert.ok(catalog.length >= 30);
  for (const { output } of catalog) {
    const html = await read(`pages-dist/${output}`);
    const head = html.slice(0, html.indexOf("</head>"));
    const links = [...head.matchAll(/<link\b[^>]*>/g)].map(([tag]) => tag);
    const alternates = links.filter((tag) => /\brel="alternate"/.test(tag));
    const feeds = alternates.filter((tag) => /type="application\/rss\+xml"/.test(tag));
    assert.equal(feeds.length, 1, output);
    assert.match(feeds[0], /href="\/feed\.xml"/);
    // Every route also offers its Markdown version; the standalone 404 has none.
    const markdown = alternates.filter((tag) => /type="text\/markdown"/.test(tag));
    assert.equal(markdown.length, output === "404.html" ? 0 : 1, output);
    assert.equal(alternates.length, feeds.length + markdown.length, output);
    const me = links.filter((tag) => /\brel="me"/.test(tag)).map((tag) => tag.match(/href="([^"]+)"/)[1]);
    assert.deepEqual(me, profiles, output);
  }
});

test("rel=me profiles match the Person schema and llms.txt names the feed", async () => {
  const home = await read("pages-dist/index.html");
  const person = [...home.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
    .flatMap(([, json]) => JSON.parse(json)["@graph"] ?? [])
    .find((record) => record["@type"] === "Person");
  assert.deepEqual(person.sameAs, profiles);
  assert.match(await read("pages-dist/llms.txt"), /Essay feed \(RSS\): https:\/\/mh0pe\.github\.io\/feed\.xml/);
});

test("the IndexNow key file is published unchanged at the site root", async () => {
  assert.match(indexNowKey, /^[a-f0-9]{32}$/);
  assert.equal(indexNowKeyFile, `${indexNowKey}.txt`);
  assert.equal(await read(`public/${indexNowKeyFile}`), indexNowKey);
  assert.equal(await read(`pages-dist/${indexNowKeyFile}`), indexNowKey);
});

test("IndexNow submits only URLs a deployment adds or re-dates, unless every URL is requested", async () => {
  const current = await read("public/sitemap.xml");
  const urls = sitemapUrls(current);
  assert.ok(urls.length >= 27);
  assert.ok(urls.every((url) => url.startsWith(`${origin}/`)));

  assert.deepEqual(urlsToSubmit({ current, previous: current }), []);
  assert.deepEqual(urlsToSubmit({ current, previous: null }), []);
  assert.deepEqual(urlsToSubmit({ current, all: true }), urls);

  const added = `${origin}/blog/a-new-essay/`;
  const next = current.replace("</urlset>", `  <url><loc>${added}</loc></url>\n</urlset>`);
  assert.deepEqual(urlsToSubmit({ current: next, previous: current }), [added]);

  const dated = `${origin}/blog/slowest-shard/`;
  const lastmod = sitemapEntries(current).get(dated);
  assert.match(lastmod, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(sitemapEntries(current).get(`${origin}/`), null);
  const revised = current.replace(`<loc>${dated}</loc><lastmod>${lastmod}</lastmod>`, `<loc>${dated}</loc><lastmod>2099-01-01</lastmod>`);
  assert.notEqual(revised, current);
  assert.deepEqual(urlsToSubmit({ current: revised, previous: current }), [dated]);
  assert.throws(
    () => urlsToSubmit({ current: "<urlset><url><loc>https://example.com/</loc></url></urlset>", all: true }),
    /outside https:\/\/mh0pe\.github\.io/,
  );

  assert.deepEqual(indexNowPayload([added]), {
    host: indexNowHost,
    key: indexNowKey,
    keyLocation: `${origin}/${indexNowKey}.txt`,
    urlList: [added],
  });
});

test("an unknown previous revision submits nothing", () => {
  for (const before of [null, "", "0".repeat(40), "not-a-sha", "f".repeat(40)]) {
    assert.deepEqual(previousState(before), { known: false, sitemap: null, hadKey: false }, String(before));
  }
});

test("the deployment workflow notifies IndexNow after deploy without widening permissions", async () => {
  const workflow = await read(".github/workflows/pages.yml");
  const job = workflow.slice(workflow.indexOf("\n  notify-indexnow:"));
  assert.ok(job.length > 0 && workflow.indexOf("\n  deploy:") < workflow.indexOf("\n  notify-indexnow:"));
  assert.match(job, /needs: deploy/);
  assert.match(job, /continue-on-error: true/);
  assert.match(job, /permissions:\n\s+contents: read\n\n/);
  assert.doesNotMatch(job, /pages: write|id-token: write|contents: write/);
  assert.match(job, /actions\/checkout@d23441a48e516b6c34aea4fa41551a30e30af803/);
  assert.match(job, /actions\/setup-node@249970729cb0ef3589644e2896645e5dc5ba9c38/);
  assert.match(job, /node-version: "22\.23\.3"/);
  assert.match(job, /BEFORE_SHA: \$\{\{ github\.event\.before \}\}/);
  assert.match(job, /node tools\/notify-indexnow\.mjs "\$\{arguments\[@\]\}"/);
  // Event data reaches the shell only through environment variables.
  assert.doesNotMatch(job.slice(job.indexOf("run: |")), /\$\{\{/);
});
